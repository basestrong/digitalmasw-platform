import { NextRequest, NextResponse } from "next/server";
import {
  getDailyCreditsUsed,
  getSessionUser,
  getUserWorkspace,
  readDb,
  slugify,
  uid,
  writeDb,
} from "@/lib/store";
import { PRICING_PLANS } from "@/lib/catalog";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = readDb();
  const workspace = getUserWorkspace(db, user.id);
  if (!workspace) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  return NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name },
    workspace,
    dailyCreditsUsed: getDailyCreditsUsed(db, workspace.id),
    clients: db.clients.filter((c) => c.workspaceId === workspace.id),
    assets: db.assets.filter((a) => a.workspaceId === workspace.id),
    leads: db.leads.filter((l) => l.workspaceId === workspace.id),
    tasks: db.tasks.filter((t) => t.workspaceId === workspace.id),
    appointments: db.appointments.filter((a) => a.workspaceId === workspace.id),
    invoices: db.invoices.filter((i) => i.workspaceId === workspace.id),
    workflows: db.workflows.filter((w) => w.workspaceId === workspace.id),
    members: db.members.filter((m) => m.workspaceId === workspace.id),
    creditTransactions: db.creditTransactions
      .filter((t) => t.workspaceId === workspace.id)
      .slice(0, 60),
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = readDb();
  const workspace = getUserWorkspace(db, user.id);
  if (!workspace) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  const body = (await req.json()) as {
    action: string;
    name?: string;
    trade?: string;
    city?: string;
    offer?: string;
    brandTone?: string;
    brandNotes?: string;
    whatsappNumber?: string;
    retainerInr?: number;
    baselineEnquiries?: number;
    baselineBookings?: number;
    clientId?: string;
    email?: string;
    role?: "admin" | "editor" | "viewer";
    plan?: "free" | "discovery" | "agency";
    triggerEvent?: string;
    channel?: "whatsapp_draft" | "email" | "webhook";
    webhookUrl?: string;
    templatePrompt?: string;
    workflowId?: string;
  };

  if (body.action === "create_client") {
    const name = (body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Client name is required." }, { status: 400 });
    const base = slugify(name);
    const uniqueSlug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
    const client = {
      id: uid("cli"),
      workspaceId: workspace.id,
      name,
      trade: (body.trade || "Local Business").trim(),
      city: (body.city || "").trim(),
      offer: (body.offer || "Free Consultation").trim(),
      brandTone: (body.brandTone || "Friendly, trustworthy, direct").trim(),
      brandNotes: (body.brandNotes || "").trim(),
      whatsappNumber: (body.whatsappNumber || "").replace(/[^0-9]/g, ""),
      baselineEnquiries: Number(body.baselineEnquiries) || 0,
      baselineBookings: Number(body.baselineBookings) || 0,
      publicSlug: uniqueSlug,
      portalToken: `portal-${Math.random().toString(36).slice(2, 10)}`,
      retainerInr: Number(body.retainerInr) || 30000,
      createdAt: new Date().toISOString(),
    };
    db.clients.unshift(client);
    writeDb(db);
    return NextResponse.json({ ok: true, client });
  }

  if (body.action === "update_client" && body.clientId) {
    const client = db.clients.find(
      (c) => c.id === body.clientId && c.workspaceId === workspace.id
    );
    if (!client) return NextResponse.json({ error: "Client not found" }, { status: 404 });
    if (body.name !== undefined) client.name = body.name.trim() || client.name;
    if (body.trade !== undefined) client.trade = body.trade.trim();
    if (body.city !== undefined) client.city = body.city.trim();
    if (body.offer !== undefined) client.offer = body.offer.trim();
    if (body.brandTone !== undefined) client.brandTone = body.brandTone.trim();
    if (body.brandNotes !== undefined) client.brandNotes = body.brandNotes.trim();
    if (body.whatsappNumber !== undefined)
      client.whatsappNumber = body.whatsappNumber.replace(/[^0-9]/g, "");
    if (body.baselineEnquiries !== undefined)
      client.baselineEnquiries = Math.max(0, Number(body.baselineEnquiries) || 0);
    if (body.baselineBookings !== undefined)
      client.baselineBookings = Math.max(0, Number(body.baselineBookings) || 0);
    if (body.retainerInr !== undefined)
      client.retainerInr = Math.max(0, Number(body.retainerInr) || 0);
    writeDb(db);
    return NextResponse.json({ ok: true, client });
  }

  if (body.action === "invite_member") {
    const email = (body.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email required." }, { status: 400 });
    }
    const member = {
      id: uid("mem"),
      workspaceId: workspace.id,
      email,
      name: body.name?.trim() || email.split("@")[0],
      role: body.role || "editor",
      status: "active" as const,
      createdAt: new Date().toISOString(),
    };
    db.members.push(member);
    writeDb(db);
    return NextResponse.json({ ok: true, member });
  }

  if (body.action === "upgrade_plan" && body.plan) {
    const planCfg = PRICING_PLANS.find((p) => p.id === body.plan);
    if (!planCfg) return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    workspace.plan = planCfg.id;
    workspace.dailyCreditLimit = planCfg.id === "agency" ? 3000 : planCfg.id === "discovery" ? 1000 : 500;
    // Unused existing credits roll over forever; add plan's monthly grant
    const added = planCfg.id === "free" ? 0 : planCfg.creditsMonthly;
    if (added > 0) {
      workspace.creditBalance += added;
      db.creditTransactions.unshift({
        id: uid("tx"),
        workspaceId: workspace.id,
        userId: user.id,
        kind: "plan_grant",
        amount: added,
        module: "billing",
        note: `Switched to ${planCfg.name} plan (+${added} credits; previous balance rolled over)`,
        createdAt: new Date().toISOString(),
      });
    }
    writeDb(db);
    return NextResponse.json({ ok: true, workspace });
  }

  if (body.action === "create_workflow") {
    const name = (body.name || "").trim();
    if (!name || !body.clientId) {
      return NextResponse.json({ error: "Workflow name and client required." }, { status: 400 });
    }
    const wf = {
      id: uid("wf"),
      workspaceId: workspace.id,
      clientId: body.clientId,
      name,
      triggerEvent: body.triggerEvent || "new_lead",
      channel: body.channel || "whatsapp_draft",
      webhookUrl: (body.webhookUrl || "").trim(),
      templatePrompt: (body.templatePrompt || "").trim(),
      enabled: true,
      createdAt: new Date().toISOString(),
    };
    db.workflows.unshift(wf);
    writeDb(db);
    return NextResponse.json({ ok: true, workflow: wf });
  }

  if (body.action === "toggle_workflow" && body.workflowId) {
    const wf = db.workflows.find(
      (w) => w.id === body.workflowId && w.workspaceId === workspace.id
    );
    if (!wf) return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    wf.enabled = !wf.enabled;
    writeDb(db);
    return NextResponse.json({ ok: true, workflow: wf });
  }

  return NextResponse.json({ error: "Unsupported workspace action." }, { status: 400 });
}
