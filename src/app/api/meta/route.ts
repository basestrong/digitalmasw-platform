import { NextRequest, NextResponse } from "next/server";
import { generateTextWithOpenAI } from "@/lib/openai";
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

const META_GRAPH = "https://graph.facebook.com/v21.0";

function normalizeAdAccount(id: string): string {
  const clean = id.replace(/[^0-9]/g, "");
  return clean ? `act_${clean}` : "";
}

function maskToken(token: string): string {
  if (!token) return "";
  if (token.length <= 8) return "••••••••";
  return `${token.slice(0, 4)}••••${token.slice(-4)}`;
}

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = readDb();
  const workspace = getUserWorkspace(db, user.id);
  if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });

  const clientId = req.nextUrl.searchParams.get("clientId") || "";
  const cfg = db.metaConfigs.find(
    (m) => m.workspaceId === workspace.id && (!clientId || m.clientId === clientId)
  );
  const campaigns = db.metaCampaigns.filter(
    (c) => c.workspaceId === workspace.id && (!clientId || c.clientId === clientId)
  );

  return NextResponse.json({
    config: cfg
      ? {
          adAccountId: cfg.adAccountId,
          pageId: cfg.pageId,
          hasToken: Boolean(cfg.accessToken),
          tokenPreview: maskToken(cfg.accessToken),
          dailyBudgetInr: cfg.dailyBudgetInr,
          autoPauseCplInr: cfg.autoPauseCplInr,
          autopilotEnabled: cfg.autopilotEnabled,
        }
      : null,
    campaigns,
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = readDb();
  const workspace = getUserWorkspace(db, user.id);
  if (!workspace) return NextResponse.json({ error: "Workspace not found" }, { status: 404 });

  const body = (await req.json()) as {
    action: string;
    clientId: string;
    campaignId?: string;
    adAccountId?: string;
    pageId?: string;
    accessToken?: string;
    dailyBudgetInr?: number;
    autoPauseCplInr?: number;
    autopilotEnabled?: boolean;
    brief?: string;
    objective?: string;
    status?: "paused" | "active";
  };

  const client = db.clients.find((c) => c.id === body.clientId && c.workspaceId === workspace.id);
  if (!client) return NextResponse.json({ error: "Select a valid client first." }, { status: 400 });

  if (body.action === "save_config") {
    let cfg = db.metaConfigs.find((m) => m.workspaceId === workspace.id && m.clientId === client.id);
    if (!cfg) {
      cfg = {
        id: uid("mcfg"),
        workspaceId: workspace.id,
        clientId: client.id,
        adAccountId: "",
        pageId: "",
        accessToken: "",
        dailyBudgetInr: 1000,
        autoPauseCplInr: 250,
        autopilotEnabled: true,
        updatedAt: new Date().toISOString(),
      };
      db.metaConfigs.push(cfg);
    }
    if (body.adAccountId !== undefined) cfg.adAccountId = body.adAccountId.trim();
    if (body.pageId !== undefined) cfg.pageId = body.pageId.trim();
    if (body.accessToken && body.accessToken.trim()) cfg.accessToken = body.accessToken.trim();
    if (body.dailyBudgetInr !== undefined) cfg.dailyBudgetInr = Math.max(100, Number(body.dailyBudgetInr) || 1000);
    if (body.autoPauseCplInr !== undefined) cfg.autoPauseCplInr = Math.max(20, Number(body.autoPauseCplInr) || 250);
    if (body.autopilotEnabled !== undefined) cfg.autopilotEnabled = Boolean(body.autopilotEnabled);
    cfg.updatedAt = new Date().toISOString();
    writeDb(db);
    return NextResponse.json({
      ok: true,
      config: {
        adAccountId: cfg.adAccountId,
        pageId: cfg.pageId,
        hasToken: Boolean(cfg.accessToken),
        tokenPreview: maskToken(cfg.accessToken),
        dailyBudgetInr: cfg.dailyBudgetInr,
        autoPauseCplInr: cfg.autoPauseCplInr,
        autopilotEnabled: cfg.autopilotEnabled,
      },
    });
  }

  if (body.action === "generate_campaign") {
    const cost = 6;
    const resv = reserveCredits(db, workspace.id, user.id, cost, "meta-ads", `AI Meta Campaign for ${client.name}`);
    if (!resv.ok) return NextResponse.json({ error: resv.error }, { status: 402 });
    writeDb(db);

    const cfg = db.metaConfigs.find((m) => m.workspaceId === workspace.id && m.clientId === client.id);
    const budget = Math.max(100, Number(body.dailyBudgetInr) || cfg?.dailyBudgetInr || 1000);
    const targetCpl = Math.max(20, Number(body.autoPauseCplInr) || cfg?.autoPauseCplInr || 250);
    const brief = (body.brief || client.offer).trim();
    const objective = body.objective || "OUTCOME_LEADS";

    try {
      const ai = await generateTextWithOpenAI({
        systemPrompt: `You are a Meta Ads media buyer. Return STRICT valid JSON only (no markdown fences) with keys:
"name" (string), "audienceSummary" (string), "adVariations" (array of 3 objects each with "hook", "primaryText", "headline", "cta", "imagePrompt").
Client: ${client.name} (${client.trade}, ${client.city || "India"}). Offer: ${client.offer}. Daily budget: ₹${budget}. Max CPL: ₹${targetCpl}.`,
        userPrompt: `Create a high-converting Meta Ads campaign for: ${brief} (Objective: ${objective})`,
        maxTokens: 1100,
      });

      const cleaned = ai.text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      let parsed: {
        name?: string;
        audienceSummary?: string;
        adVariations?: { hook: string; primaryText: string; headline: string; cta: string; imagePrompt: string }[];
      };
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = {
          name: `${client.name} — Lead Campaign`,
          audienceSummary: `Local residents aged 22–50 within 8 km of ${client.city || "your city"} interested in ${client.trade}.`,
          adVariations: [
            {
              hook: `Still delaying ${client.trade.toLowerCase()}? Start with ${client.offer}.`,
              primaryText: `${client.name} makes it effortless. Claim "${client.offer}" this week — limited slots available.`,
              headline: client.offer.slice(0, 40),
              cta: "LEARN_MORE",
              imagePrompt: `Clean modern commercial ad visual for ${client.name} in ${client.city || "India"}`,
            },
          ],
        };
      }

      const dbAfter = readDb();
      commitCredits(dbAfter, workspace.id, user.id, "meta-ads", `Created Meta Ads blueprint for ${client.name}`);
      const campaign = {
        id: uid("mcmp"),
        workspaceId: workspace.id,
        clientId: client.id,
        name: parsed.name || `${client.name} — AI Lead Campaign`,
        objective,
        status: "draft" as const,
        mode: "sandbox" as const,
        dailyBudgetInr: budget,
        targetCplInr: targetCpl,
        audienceSummary: parsed.audienceSummary || `Local audience in ${client.city || "India"}`,
        adVariations: Array.isArray(parsed.adVariations) ? parsed.adVariations.slice(0, 3) : [],
        metrics: { spendInr: 0, impressions: 0, clicks: 0, leads: 0, cplInr: 0 },
        lastAutopilotNote: "Generated by AI. Connect Meta Graph credentials to publish live, or launch in Sandbox.",
        createdAt: new Date().toISOString(),
      };
      dbAfter.metaCampaigns.unshift(campaign);
      writeDb(dbAfter);
      return NextResponse.json({ ok: true, campaign });
    } catch (err) {
      const dbErr = readDb();
      refundCredits(dbErr, workspace.id, user.id, cost, "meta-ads", "Auto-refunded after Meta AI error");
      writeDb(dbErr);
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Failed to generate campaign; credits refunded." },
        { status: 502 }
      );
    }
  }

  if (body.action === "publish_campaign" && body.campaignId) {
    const campaign = db.metaCampaigns.find(
      (c) => c.id === body.campaignId && c.workspaceId === workspace.id
    );
    if (!campaign) return NextResponse.json({ error: "Campaign not found" }, { status: 404 });

    const cfg = db.metaConfigs.find((m) => m.workspaceId === workspace.id && m.clientId === client.id);
    const adAcct = cfg ? normalizeAdAccount(cfg.adAccountId) : "";

    if (cfg?.accessToken && adAcct) {
      // Real Meta Marketing API v21.0 call (creates campaign in PAUSED state first for spend safety)
      const params = new URLSearchParams({
        name: campaign.name,
        objective: campaign.objective || "OUTCOME_LEADS",
        status: "PAUSED",
        special_ad_categories: "[]",
        access_token: cfg.accessToken,
      });
      const metaRes = await fetch(`${META_GRAPH}/${adAcct}/campaigns`, {
        method: "POST",
        body: params,
      });
      const metaData = (await metaRes.json().catch(() => ({}))) as { id?: string; error?: { message?: string } };
      if (!metaRes.ok || !metaData.id) {
        return NextResponse.json(
          { error: `Meta API Error: ${metaData.error?.message || metaRes.status}` },
          { status: 502 }
        );
      }
      campaign.mode = "live";
      campaign.metaCampaignId = metaData.id;
      campaign.status = "paused";
      campaign.lastAutopilotNote = `Published to Meta (${metaData.id}) as PAUSED for safe review before spend.`;
    } else {
      campaign.mode = "sandbox";
      campaign.status = "active";
      campaign.lastAutopilotNote = "Launched in Sandbox preview (add Meta Ad Account ID + Token to publish live).";
    }
    writeDb(db);
    return NextResponse.json({ ok: true, campaign });
  }

  if (body.action === "toggle_status" && body.campaignId && body.status) {
    const campaign = db.metaCampaigns.find(
      (c) => c.id === body.campaignId && c.workspaceId === workspace.id
    );
    if (!campaign) return NextResponse.json({ error: "Campaign not found" }, { status: 404 });

    const cfg = db.metaConfigs.find((m) => m.workspaceId === workspace.id && m.clientId === client.id);
    if (campaign.mode === "live" && campaign.metaCampaignId && cfg?.accessToken) {
      const params = new URLSearchParams({
        status: body.status === "active" ? "ACTIVE" : "PAUSED",
        access_token: cfg.accessToken,
      });
      const res = await fetch(`${META_GRAPH}/${campaign.metaCampaignId}`, { method: "POST", body: params });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        return NextResponse.json({ error: err.error?.message || "Meta status update failed" }, { status: 502 });
      }
    }
    campaign.status = body.status;
    campaign.lastAutopilotNote = `Campaign set to ${body.status.toUpperCase()} at ${new Date().toLocaleTimeString()}.`;
    writeDb(db);
    return NextResponse.json({ ok: true, campaign });
  }

  if (body.action === "sync_and_autopilot" && body.campaignId) {
    const campaign = db.metaCampaigns.find(
      (c) => c.id === body.campaignId && c.workspaceId === workspace.id
    );
    if (!campaign) return NextResponse.json({ error: "Campaign not found" }, { status: 404 });

    const cfg = db.metaConfigs.find((m) => m.workspaceId === workspace.id && m.clientId === client.id);
    if (campaign.mode === "live" && campaign.metaCampaignId && cfg?.accessToken) {
      const url = `${META_GRAPH}/${campaign.metaCampaignId}/insights?fields=spend,impressions,clicks,actions&date_preset=last_7d&access_token=${encodeURIComponent(cfg.accessToken)}`;
      const res = await fetch(url);
      if (res.ok) {
        const json = (await res.json()) as {
          data?: Array<{ spend?: string; impressions?: string; clicks?: string; actions?: Array<{ action_type: string; value: string }> }>;
        };
        const row = json.data?.[0];
        const spend = Math.round(Number(row?.spend || 0));
        const leadAction = row?.actions?.find((a) => a.action_type === "lead");
        const leads = Number(leadAction?.value || 0);
        campaign.metrics = {
          spendInr: spend,
          impressions: Number(row?.impressions || 0),
          clicks: Number(row?.clicks || 0),
          leads,
          cplInr: leads > 0 ? Math.round(spend / leads) : spend,
        };
      }
    } else {
      // Clear labeled sandbox telemetry increment for testing autopilot rules
      const spend = campaign.metrics.spendInr + Math.round(campaign.dailyBudgetInr * 0.4);
      const leads = campaign.metrics.leads + Math.max(1, Math.round((campaign.dailyBudgetInr * 0.4) / Math.max(90, campaign.targetCplInr * 0.85)));
      campaign.metrics = {
        spendInr: spend,
        impressions: campaign.metrics.impressions + 1840,
        clicks: campaign.metrics.clicks + 58,
        leads,
        cplInr: Math.round(spend / Math.max(1, leads)),
      };
    }

    // Autopilot evaluation rule
    if (campaign.metrics.leads > 0 && campaign.metrics.cplInr > campaign.targetCplInr) {
      campaign.status = "paused";
      campaign.lastAutopilotNote = `Autopilot paused campaign: CPL ₹${campaign.metrics.cplInr} exceeded max cap ₹${campaign.targetCplInr}. Test fresh ad hook before resuming.`;
    } else if (campaign.metrics.leads > 0 && campaign.metrics.cplInr <= Math.round(campaign.targetCplInr * 0.75)) {
      const scaled = Math.round(campaign.dailyBudgetInr * 1.2);
      campaign.lastAutopilotNote = `Autopilot recommendation: Winner! CPL ₹${campaign.metrics.cplInr} is 25%+ below cap ₹${campaign.targetCplInr}. Safe to scale budget to ₹${scaled}/day.`;
    } else {
      campaign.lastAutopilotNote = `Autopilot check passed: CPL ₹${campaign.metrics.cplInr || 0} within target ₹${campaign.targetCplInr} (${campaign.mode === "sandbox" ? "sandbox metrics" : "live Meta metrics"}).`;
    }

    writeDb(db);
    return NextResponse.json({ ok: true, campaign });
  }

  return NextResponse.json({ error: "Unsupported Meta action" }, { status: 400 });
}
