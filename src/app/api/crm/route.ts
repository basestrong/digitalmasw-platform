import { NextRequest, NextResponse } from "next/server";
import { generateTextWithOpenAI } from "@/lib/openai";
import { getSessionUser, getUserWorkspace, readDb, uid, writeDb } from "@/lib/store";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = readDb();
  const workspace = getUserWorkspace(db, user.id);
  if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });

  const body = (await req.json()) as {
    action: string;
    clientId?: string;
    leadId?: string;
    stage?: "new" | "contacted" | "booked" | "won" | "lost";
    name?: string;
    phone?: string;
    email?: string;
    message?: string;
    title?: string;
    dueDate?: string;
    taskId?: string;
    leadName?: string;
    scheduledFor?: string;
    channel?: string;
    notes?: string;
    amountInr?: number;
    gstRate?: number;
    invoiceId?: string;
    webhookUrl?: string;
  };

  if (body.action === "add_lead" && body.clientId) {
    const client = db.clients.find((c) => c.id === body.clientId && c.workspaceId === workspace.id);
    if (!client) return NextResponse.json({ error: "Client not found" }, { status: 404 });
    const name = (body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Lead name required" }, { status: 400 });

    const lead = {
      id: uid("lead"),
      workspaceId: workspace.id,
      clientId: client.id,
      name,
      phone: (body.phone || "").trim(),
      email: (body.email || "").trim(),
      message: (body.message || "").trim(),
      source: "manual_crm",
      stage: "new" as const,
      aiReplyDraft: `Hi ${name.split(" ")[0]}! Thanks for connecting with ${client.name}. Would you like to claim our ${client.offer}? Reply with your preferred time slot.`,
      createdAt: new Date().toISOString(),
    };
    db.leads.unshift(lead);
    writeDb(db);
    return NextResponse.json({ ok: true, lead });
  }

  if (body.action === "update_stage" && body.leadId && body.stage) {
    const lead = db.leads.find((l) => l.id === body.leadId && l.workspaceId === workspace.id);
    if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    lead.stage = body.stage;
    writeDb(db);
    return NextResponse.json({ ok: true, lead });
  }

  if (body.action === "draft_reply" && body.leadId) {
    const lead = db.leads.find((l) => l.id === body.leadId && l.workspaceId === workspace.id);
    if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    const client = db.clients.find((c) => c.id === lead.clientId);
    try {
      const res = await generateTextWithOpenAI({
        systemPrompt: `Draft a warm, 2-sentence WhatsApp/SMS follow-up message on behalf of ${client?.name || "our team"}. Offer: ${client?.offer || "consultation"}. Tone: ${client?.brandTone || "helpful"}.`,
        userPrompt: `Lead Name: ${lead.name}\nMessage: ${lead.message || "Interested in offer"}`,
        maxTokens: 180,
      });
      lead.aiReplyDraft = res.text;
      writeDb(db);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Could not generate draft" },
        { status: 502 }
      );
    }
    return NextResponse.json({ ok: true, lead });
  }

  if (body.action === "dispatch_webhook" && body.leadId) {
    const lead = db.leads.find((l) => l.id === body.leadId && l.workspaceId === workspace.id);
    if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    const targetUrl = (body.webhookUrl || "").trim();
    if (targetUrl && /^https?:\/\//i.test(targetUrl)) {
      await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "lead_followup",
          lead,
          sentAt: new Date().toISOString(),
        }),
      }).catch(() => undefined);
    }
    if (lead.stage === "new") lead.stage = "contacted";
    writeDb(db);
    return NextResponse.json({ ok: true, lead });
  }

  if (body.action === "add_task" && body.clientId) {
    const task = {
      id: uid("tsk"),
      workspaceId: workspace.id,
      clientId: body.clientId,
      title: (body.title || "").trim() || "Follow up with client",
      dueDate: body.dueDate || new Date().toISOString().slice(0, 10),
      status: "open" as const,
      createdAt: new Date().toISOString(),
    };
    db.tasks.unshift(task);
    writeDb(db);
    return NextResponse.json({ ok: true, task });
  }

  if (body.action === "toggle_task" && body.taskId) {
    const task = db.tasks.find((t) => t.id === body.taskId && t.workspaceId === workspace.id);
    if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
    task.status = task.status === "open" ? "done" : "open";
    writeDb(db);
    return NextResponse.json({ ok: true, task });
  }

  if (body.action === "add_appointment" && body.clientId) {
    const apt = {
      id: uid("apt"),
      workspaceId: workspace.id,
      clientId: body.clientId,
      leadName: (body.leadName || "").trim() || "Client Call",
      scheduledFor: (body.scheduledFor || "").trim() || "Tomorrow · 11:00 AM",
      channel: body.channel || "Phone Call",
      notes: body.notes || "",
      createdAt: new Date().toISOString(),
    };
    db.appointments.unshift(apt);
    writeDb(db);
    return NextResponse.json({ ok: true, appointment: apt });
  }

  if (body.action === "create_invoice" && body.clientId) {
    const count = db.invoices.filter((i) => i.workspaceId === workspace.id).length + 1;
    const inv = {
      id: uid("inv"),
      workspaceId: workspace.id,
      clientId: body.clientId,
      invoiceNumber: `DM-2026-${String(count).padStart(3, "0")}`,
      amountInr: Math.max(100, Number(body.amountInr) || 30000),
      gstRate: Number(body.gstRate ?? 18),
      status: "sent" as const,
      notes: body.notes || "Monthly AI Marketing & Automation Retainer",
      createdAt: new Date().toISOString(),
    };
    db.invoices.unshift(inv);
    writeDb(db);
    return NextResponse.json({ ok: true, invoice: inv });
  }

  if (body.action === "mark_invoice_paid" && body.invoiceId) {
    const inv = db.invoices.find((i) => i.id === body.invoiceId && i.workspaceId === workspace.id);
    if (!inv) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    inv.status = inv.status === "paid" ? "sent" : "paid";
    writeDb(db);
    return NextResponse.json({ ok: true, invoice: inv });
  }

  return NextResponse.json({ error: "Unsupported CRM action" }, { status: 400 });
}
