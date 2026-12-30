import { NextRequest, NextResponse } from "next/server";
import { generateTextWithOpenAI } from "@/lib/openai";
import { readDb, uid, writeDb } from "@/lib/store";

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    action: "submit_lead" | "visitor_chat";
    slug: string;
    name?: string;
    phone?: string;
    email?: string;
    message?: string;
    chatQuestion?: string;
  };

  const db = readDb();
  const client = db.clients.find((c) => c.publicSlug === body.slug);
  if (!client) {
    return NextResponse.json({ error: "Client page not found." }, { status: 404 });
  }

  if (body.action === "visitor_chat") {
    const question = (body.chatQuestion || "").trim();
    if (!question) {
      return NextResponse.json({ error: "Please ask a question." }, { status: 400 });
    }
    try {
      const res = await generateTextWithOpenAI({
        systemPrompt: `You are the friendly online concierge for ${client.name} (${client.trade} in ${client.city || "India"}). Offer: ${client.offer}. Notes: ${client.brandNotes}. Answer visitor questions accurately in 2 short sentences and invite them to fill out the booking form on this page.`,
        userPrompt: question,
        maxTokens: 160,
      });
      return NextResponse.json({ ok: true, answer: res.text });
    } catch {
      return NextResponse.json({
        ok: true,
        answer: `Thanks for asking! At ${client.name}, our featured offer is "${client.offer}". Fill out the quick form on this page and our team will confirm your slot shortly.`,
      });
    }
  }

  // submit_lead
  const name = (body.name || "").trim();
  const phone = (body.phone || "").trim();
  if (!name || !phone) {
    return NextResponse.json({ error: "Name and phone/WhatsApp number are required." }, { status: 400 });
  }

  let draft = `Hi ${name.split(" ")[0]}! Thanks for contacting ${client.name} regarding "${client.offer}". When is a good time for a quick confirmation call today?`;
  try {
    const aiDraft = await generateTextWithOpenAI({
      systemPrompt: `Draft a crisp 2-sentence WhatsApp welcome reply from ${client.name} (${client.offer}). Tone: ${client.brandTone}.`,
      userPrompt: `Visitor Name: ${name}\nMessage: ${body.message || "Requested callback"}`,
      maxTokens: 140,
    });
    draft = aiDraft.text;
  } catch {
    // Keep graceful fallback draft
  }

  const lead = {
    id: uid("lead"),
    workspaceId: client.workspaceId,
    clientId: client.id,
    name,
    phone,
    email: (body.email || "").trim(),
    message: (body.message || "").trim(),
    source: "hosted_landing_page",
    stage: "new" as const,
    aiReplyDraft: draft,
    createdAt: new Date().toISOString(),
  };
  db.leads.unshift(lead);

  // Trigger any enabled webhook workflows for this client
  const hooks = db.workflows.filter(
    (w) =>
      w.clientId === client.id &&
      w.enabled &&
      w.channel === "webhook" &&
      /^https?:\/\//i.test(w.webhookUrl)
  );
  for (const hook of hooks) {
    hook.lastRunAt = new Date().toISOString();
    fetch(hook.webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "new_lead", client: client.name, lead }),
    }).catch(() => undefined);
  }

  writeDb(db);
  return NextResponse.json({
    ok: true,
    message: `Request received! ${client.name} has saved your details and prepared your follow-up.`,
  });
}
