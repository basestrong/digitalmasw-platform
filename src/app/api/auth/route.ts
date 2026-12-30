import { NextRequest, NextResponse } from "next/server";
import {
  clearSessionCookie,
  getSessionUser,
  getUserWorkspace,
  hashPassword,
  readDb,
  seedStarterDataForWorkspace,
  setSessionCookie,
  uid,
  writeDb,
} from "@/lib/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null, workspace: null });
  }
  const db = readDb();
  const workspace = getUserWorkspace(db, user.id);
  return NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name },
    workspace,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: "signup" | "login" | "demo" | "logout";
      email?: string;
      password?: string;
      name?: string;
      inviteCode?: string;
      source?: string;
    };

    if (body.action === "logout") {
      await clearSessionCookie();
      return NextResponse.json({ ok: true });
    }

    const db = readDb();

    if (body.action === "demo") {
      if (process.env.DISABLE_ONE_CLICK_DEMO === "true") {
        return NextResponse.json(
          { error: "1-click demo is disabled while public cloud access is active. Please sign in with your ID and password." },
          { status: 403 }
        );
      }
      const demoEmail = "demo@digitalmasw.com";
      let user = db.users.find((u) => u.email === demoEmail);
      if (!user) {
        const userId = uid("usr");
        const wsId = uid("ws");
        user = {
          id: userId,
          email: demoEmail,
          name: "DigitalMasW Demo Agency",
          passwordHash: hashPassword("demo123456"),
          sourceAttribution: "demo",
          createdAt: new Date().toISOString(),
        };
        db.users.push(user);
        db.workspaces.push({
          id: wsId,
          ownerId: userId,
          name: "DigitalMasW Growth Agency",
          plan: "agency",
          creditBalance: 2000,
          dailyCreditLimit: 3000,
          createdAt: new Date().toISOString(),
        });
        seedStarterDataForWorkspace(db, wsId, userId, user.email, user.name);
        writeDb(db);
      }
      await setSessionCookie(user.id);
      const workspace = getUserWorkspace(db, user.id);
      return NextResponse.json({
        ok: true,
        user: { id: user.id, email: user.email, name: user.name },
        workspace,
      });
    }

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (body.action === "signup") {
      const requiredCode = process.env.SIGNUP_ACCESS_CODE?.trim();
      if (requiredCode && (body.inviteCode || "").trim() !== requiredCode) {
        return NextResponse.json(
          { error: "Valid workspace invite code is required to register." },
          { status: 403 }
        );
      }

      const name = (body.name || "").trim() || email.split("@")[0];
      if (password.length < 8) {
        return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
      }
      const existing = db.users.find((u) => u.email === email);
      if (existing) {
        return NextResponse.json({ error: "An account with this email already exists. Please sign in." }, { status: 409 });
      }

      const userId = uid("usr");
      const wsId = uid("ws");
      const attribution = body.source || req.cookies.get("digitalmasw_src")?.value || "direct";

      const newUser = {
        id: userId,
        email,
        name,
        passwordHash: hashPassword(password),
        sourceAttribution: attribution,
        createdAt: new Date().toISOString(),
      };
      db.users.push(newUser);
      db.workspaces.push({
        id: wsId,
        ownerId: userId,
        name: `${name}'s Agency`,
        plan: "free",
        creditBalance: 100,
        dailyCreditLimit: 500,
        createdAt: new Date().toISOString(),
      });
      seedStarterDataForWorkspace(db, wsId, userId, email, name);
      writeDb(db);

      await setSessionCookie(userId);
      const workspace = getUserWorkspace(db, userId);
      return NextResponse.json({
        ok: true,
        user: { id: userId, email, name },
        workspace,
      });
    }

    // Founder full-access login (auto-provisions full Agency workspace if missing)
    const founderEmail = process.env.FOUNDER_EMAIL?.trim().toLowerCase();
    const founderPassword = process.env.FOUNDER_PASSWORD?.trim();
    if (founderEmail && founderPassword && email === founderEmail && password === founderPassword) {
      let founder = db.users.find((u) => u.email === founderEmail);
      if (!founder) {
        const userId = uid("usr");
        const wsId = uid("ws");
        founder = {
          id: userId,
          email: founderEmail,
          name: "DigitalMasW Founder",
          passwordHash: hashPassword(founderPassword),
          sourceAttribution: "founder",
          createdAt: new Date().toISOString(),
        };
        db.users.push(founder);
        db.workspaces.push({
          id: wsId,
          ownerId: userId,
          name: "DigitalMasW Agency OS",
          plan: "agency",
          creditBalance: 10000,
          dailyCreditLimit: 5000,
          createdAt: new Date().toISOString(),
        });
        seedStarterDataForWorkspace(db, wsId, userId, founder.email, founder.name);
        const ws = db.workspaces.find((w) => w.id === wsId);
        if (ws) {
          ws.plan = "agency";
          ws.creditBalance = 10000;
          ws.dailyCreditLimit = 5000;
        }
        writeDb(db);
      } else {
        const ws = getUserWorkspace(db, founder.id);
        if (ws && ws.plan !== "agency") {
          ws.plan = "agency";
          ws.dailyCreditLimit = 5000;
          writeDb(db);
        }
      }
      await setSessionCookie(founder.id);
      const workspace = getUserWorkspace(db, founder.id);
      return NextResponse.json({
        ok: true,
        user: { id: founder.id, email: founder.email, name: founder.name },
        workspace,
      });
    }

    // Standard Login
    const user = db.users.find((u) => u.email === email);
    if (!user || user.passwordHash !== hashPassword(password)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await setSessionCookie(user.id);
    const workspace = getUserWorkspace(db, user.id);
    return NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, name: user.name },
      workspace,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Authentication error" },
      { status: 500 }
    );
  }
}
