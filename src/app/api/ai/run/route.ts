import { NextRequest, NextResponse } from "next/server";
import { STUDIO_MODULES } from "@/lib/catalog";
import { generateImageWithOpenAI, generateTextWithOpenAI } from "@/lib/openai";
import {
  commitCredits,
  getSessionUser,
  getUserWorkspace,
  readDb,
  refundCredits,
  reserveCredits,
  uid,
  writeDb,
} from "@/lib/store";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    studio: string;
    clientId: string;
    prompt: string;
    competitorUrl?: string;
    voiceHistory?: { role: "user" | "assistant"; content: string }[];
    saveAsset?: boolean;
  };

  const studioMeta = STUDIO_MODULES.find((s) => s.id === body.studio);
  if (!studioMeta) {
    return NextResponse.json({ error: "Invalid studio module." }, { status: 400 });
  }

  const prompt = (body.prompt || "").trim();
  if (!prompt) {
    return NextResponse.json({ error: "Please enter a prompt or brief." }, { status: 400 });
  }

  const db = readDb();
  const workspace = getUserWorkspace(db, user.id);
  if (!workspace) {
    return NextResponse.json({ error: "Workspace not found." }, { status: 404 });
  }

  const client = db.clients.find(
    (c) => c.id === body.clientId && c.workspaceId === workspace.id
  );
  if (!client) {
    return NextResponse.json({ error: "Select a valid client workspace first." }, { status: 400 });
  }

  // Voice simulation test turns cost 1 credit; creating/saving full asset uses studioMeta.creditCost
  const isVoiceTurn = body.studio === "voice" && Array.isArray(body.voiceHistory);
  const wantsWebsiteFromAsk =
    body.studio === "ask" &&
    /\b(website|landing\s*page|web\s*page|webpage|\blp\b|build.*page|make.*page|create.*page|create.*site|build.*site)\b/i.test(
      prompt
    );
  const effectiveStudio = wantsWebsiteFromAsk ? "website" : body.studio;
  const creditCost = isVoiceTurn ? 1 : studioMeta.creditCost;

  const reservation = reserveCredits(
    db,
    workspace.id,
    user.id,
    creditCost,
    body.studio,
    `${studioMeta.name} for ${client.name}`
  );
  if (!reservation.ok) {
    return NextResponse.json({ error: reservation.error }, { status: 402 });
  }
  writeDb(db);

  // Optional lightweight competitor context fetch if user included a URL
  let competitorSnippet = "";
  if (body.competitorUrl && /^https?:\/\//i.test(body.competitorUrl.trim())) {
    try {
      const compRes = await fetch(body.competitorUrl.trim(), {
        signal: AbortSignal.timeout(4500),
      });
      if (compRes.ok) {
        const html = await compRes.text();
        competitorSnippet = html
          .replace(/<script[\s\S]*?<\/script>/gi, " ")
          .replace(/<style[\s\S]*?<\/style>/gi, " ")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 1500);
      }
    } catch {
      // Non-fatal if competitor site blocks fetch
    }
  }

  const clientContext = `Client Name: ${client.name}
Trade: ${client.trade}
City: ${client.city || "India"}
Primary Offer: ${client.offer}
Brand Tone: ${client.brandTone}
Notes: ${client.brandNotes}
Baseline Enquiries/mo: ${client.baselineEnquiries}, Baseline Bookings/mo: ${client.baselineBookings}`;

  try {
    if (body.studio === "image") {
      const enrichedPrompt = `High-converting commercial marketing visual for ${client.name} (${client.trade} in ${client.city || "India"}). Concept: ${prompt}. Clean composition, zero garbled text, modern agency quality.`;
      const img = await generateImageWithOpenAI(enrichedPrompt);
      const dbAfter = readDb();
      commitCredits(dbAfter, workspace.id, user.id, body.studio, `Generated image for ${client.name}`);
      const asset = {
        id: uid("ast"),
        workspaceId: workspace.id,
        clientId: client.id,
        studio: "image",
        title: `AI Image · ${prompt.slice(0, 48)}`,
        prompt,
        content: img.revisedPrompt || enrichedPrompt,
        imageUrl: img.imageUrl,
        creditsUsed: creditCost,
        createdAt: new Date().toISOString(),
      };
      dbAfter.assets.unshift(asset);
      writeDb(dbAfter);
      const updatedWs = dbAfter.workspaces.find((w) => w.id === workspace.id);
      return NextResponse.json({ ok: true, asset, creditBalance: updatedWs?.creditBalance ?? 0 });
    }

    const clientLeads = db.leads.filter((l) => l.clientId === client.id);
    const bookedCount = clientLeads.filter((l) => l.stage === "booked" || l.stage === "won").length;

    let systemPrompt = `You are DigitalMasW OS, an AI marketing agency strategist. Write practical, clear, plain-English deliverables tailored to the client below. Never invent fake testimonials or fake stats.\n\n${clientContext}`;

    let userPrompt = prompt;
    let model = process.env.OPENAI_TEXT_MODEL || "gpt-4o-mini";

    if (body.studio === "research") {
      userPrompt = `Task: Conduct local market & offer research.\nBrief: ${prompt}\n${competitorSnippet ? `Competitor Page Extract:\n${competitorSnippet}` : ""}\nOutput sections: 1) Target Audience & Pain Points, 2) Competitor Gap Analysis, 3) Recommended Irresistible Front-End Offer, 4) 3 Campaign Angles.`;
    } else if (body.studio === "ads") {
      userPrompt = `Task: Write 3 Meta/Instagram Ad variations (Hook, Primary Text, Headline, CTA) + 2 WhatsApp Broadcast messages.\nBrief: ${prompt}`;
    } else if (body.studio === "avatar") {
      userPrompt = `Task: Create a ready-to-record AI Avatar / Spokesperson video package (25-35 seconds).\nBrief: ${prompt}\nInclude: Spoken Script (natural pauses), Avatar Framing & Wardrobe Prompt, Captions, and CTA Overlay.`;
    } else if (body.studio === "video") {
      userPrompt = `Task: Create a Remotion-ready short vertical Reel storyboard (30-45 sec).\nBrief: ${prompt}\nFormat each scene with: [Timecode], [Visual/Remotion Motion Cue], [On-Screen Hook Text], [Voiceover Script].`;
    } else if (effectiveStudio === "website") {
      model = process.env.OPENAI_PRO_MODEL || model;
      systemPrompt = `You are a conversion-focused landing page architect. Return STRICT valid JSON only (no markdown fences) with keys: "headline" (string), "subheadline" (string), "ctaText" (string), "highlights" (array of 3 concise bullet strings), "faqs" (array of 3 objects {"q": string, "a": string}).\n\n${clientContext}`;
      userPrompt = `Build landing page copy for: ${prompt}`;
    } else if (body.studio === "voice") {
      if (isVoiceTurn) {
        const transcript = (body.voiceHistory || [])
          .map((m) => `${m.role === "user" ? "Caller" : "Receptionist"}: ${m.content}`)
          .join("\n");
        systemPrompt = `You are a warm, concise human-sounding AI clinic/business receptionist for ${client.name}. Keep replies under 2 short sentences so text-to-speech sounds natural. Qualify interest and suggest booking the offer (${client.offer}).`;
        userPrompt = `Persona setup: ${prompt}\n\nConversation so far:\n${transcript}\nReply as the Receptionist now:`;
      } else {
        userPrompt = `Design an AI Voice Receptionist Persona & 4-step qualification script.\nBrief: ${prompt}\nInclude: Greeting, Qualifying Questions, Offer Pitch, Objection Handling.`;
      }
    } else if (body.studio === "presentation") {
      userPrompt = `Create a crisp 7-slide client strategy presentation outline.\nBrief: ${prompt}\nFor each slide list: Slide Title, Key Metric/Visual Idea, 3 Bullet Talking Points.`;
    } else if (body.studio === "proposal") {
      userPrompt = `Write a clear 1-page client retainer proposal in plain English (with ₹ pricing or currency implied).\nBrief: ${prompt}\nSections: Client Goal, 90-Day Deliverables, Weekly Cadence, Investment & Next Step.`;
    } else if (body.studio === "report") {
      userPrompt = `Write an executive Monthly Performance Report comparing live workspace metrics against starting baseline.\nLive Workspace Metrics: Total Captured Leads = ${clientLeads.length}, Booked/Won = ${bookedCount}.\nBaseline: Enquiries/mo = ${client.baselineEnquiries}, Bookings/mo = ${client.baselineBookings}.\nAdditional focus: ${prompt}`;
    }

    const aiResult = await generateTextWithOpenAI({ systemPrompt, userPrompt, model });

    let finalContent = aiResult.text;
    let builtWebsiteData: Record<string, unknown> | null = null;
    if (effectiveStudio === "website") {
      // Ensure valid JSON structure for hosted /p/[slug] renderer
      const cleaned = aiResult.text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      try {
        builtWebsiteData = JSON.parse(cleaned) as Record<string, unknown>;
        finalContent = JSON.stringify(builtWebsiteData);
      } catch {
        builtWebsiteData = {
          headline: `${client.name}: ${client.offer}`,
          subheadline: cleaned.slice(0, 220),
          ctaText: "Book Your Slot Now",
          highlights: [
            `Tailored for ${client.city || "your city"} customers`,
            "Transparent pricing & instant WhatsApp confirmation",
            "Trusted local team with fast response SLA",
          ],
          faqs: [
            { q: "How soon do you confirm?", a: "Our team responds within minutes on WhatsApp or call." },
            { q: "What happens after I submit?", a: "We lock in your preferred slot and send directions." },
          ],
        };
        finalContent = JSON.stringify(builtWebsiteData);
      }
    }

    const dbAfter = readDb();
    commitCredits(dbAfter, workspace.id, user.id, effectiveStudio, `Completed ${studioMeta.name}`);

    if (isVoiceTurn && !body.saveAsset) {
      writeDb(dbAfter);
      const updatedWs = dbAfter.workspaces.find((w) => w.id === workspace.id);
      return NextResponse.json({
        ok: true,
        replyText: finalContent,
        creditBalance: updatedWs?.creditBalance ?? 0,
      });
    }

    const asset = {
      id: uid("ast"),
      workspaceId: workspace.id,
      clientId: client.id,
      studio: effectiveStudio,
      title:
        effectiveStudio === "website"
          ? `Live Landing Page · ${client.name}`
          : `${studioMeta.name} · ${client.name}`,
      prompt,
      content: finalContent,
      creditsUsed: creditCost,
      createdAt: new Date().toISOString(),
    };
    dbAfter.assets.unshift(asset);
    writeDb(dbAfter);

    const updatedWs = dbAfter.workspaces.find((w) => w.id === workspace.id);
    return NextResponse.json({
      ok: true,
      asset,
      builtWebsite: effectiveStudio === "website",
      liveUrl: effectiveStudio === "website" ? `/p/${client.publicSlug}` : undefined,
      websiteData: builtWebsiteData,
      replyText: finalContent,
      creditBalance: updatedWs?.creditBalance ?? 0,
    });
  } catch (err) {
    // Auto-refund reserved credits on failure (Gloopy trust guarantee)
    const dbErr = readDb();
    refundCredits(
      dbErr,
      workspace.id,
      user.id,
      creditCost,
      body.studio,
      `Auto-refunded after ${studioMeta.name} error`
    );
    writeDb(dbErr);
    const updatedWs = dbErr.workspaces.find((w) => w.id === workspace.id);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "AI generation failed; credits refunded.",
        refunded: creditCost,
        creditBalance: updatedWs?.creditBalance ?? 0,
      },
      { status: 502 }
    );
  }
}
