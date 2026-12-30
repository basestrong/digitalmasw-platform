import fs from "fs";
import path from "path";
import crypto from "crypto";
import { cookies } from "next/headers";

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  sourceAttribution?: string;
  createdAt: string;
}

export interface WorkspaceRecord {
  id: string;
  ownerId: string;
  name: string;
  plan: "free" | "discovery" | "agency";
  creditBalance: number;
  dailyCreditLimit: number;
  createdAt: string;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  email: string;
  name: string;
  role: "owner" | "admin" | "editor" | "viewer";
  status: "active" | "pending";
  createdAt: string;
}

export interface CreditTransaction {
  id: string;
  workspaceId: string;
  userId: string;
  kind: "trial_grant" | "plan_grant" | "reserve" | "commit" | "refund";
  amount: number;
  module: string;
  note: string;
  createdAt: string;
}

export interface ClientRecord {
  id: string;
  workspaceId: string;
  name: string;
  trade: string;
  city: string;
  offer: string;
  brandTone: string;
  brandNotes: string;
  whatsappNumber: string;
  baselineEnquiries: number;
  baselineBookings: number;
  publicSlug: string;
  portalToken: string;
  retainerInr: number;
  createdAt: string;
}

export interface AssetRecord {
  id: string;
  workspaceId: string;
  clientId: string;
  studio: string;
  title: string;
  prompt: string;
  content: string;
  imageUrl?: string;
  creditsUsed: number;
  createdAt: string;
}

export interface LeadRecord {
  id: string;
  workspaceId: string;
  clientId: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  source: string;
  stage: "new" | "contacted" | "booked" | "won" | "lost";
  aiReplyDraft: string;
  createdAt: string;
}

export interface TaskRecord {
  id: string;
  workspaceId: string;
  clientId: string;
  title: string;
  dueDate: string;
  status: "open" | "done";
  createdAt: string;
}

export interface AppointmentRecord {
  id: string;
  workspaceId: string;
  clientId: string;
  leadName: string;
  scheduledFor: string;
  channel: string;
  notes: string;
  createdAt: string;
}

export interface InvoiceRecord {
  id: string;
  workspaceId: string;
  clientId: string;
  invoiceNumber: string;
  amountInr: number;
  gstRate: number;
  status: "draft" | "sent" | "paid";
  notes: string;
  createdAt: string;
}

export interface WorkflowRecord {
  id: string;
  workspaceId: string;
  clientId: string;
  name: string;
  triggerEvent: string;
  channel: "whatsapp_draft" | "email" | "webhook";
  webhookUrl: string;
  templatePrompt: string;
  enabled: boolean;
  lastRunAt?: string;
  createdAt: string;
}

export interface AcademyProgressRecord {
  userId: string;
  completedLessonIds: string[];
}

export interface MetaConfigRecord {
  id: string;
  workspaceId: string;
  clientId: string;
  adAccountId: string;
  pageId: string;
  accessToken: string;
  dailyBudgetInr: number;
  autoPauseCplInr: number;
  autopilotEnabled: boolean;
  updatedAt: string;
}

export interface MetaCampaignRecord {
  id: string;
  workspaceId: string;
  clientId: string;
  name: string;
  objective: string;
  status: "draft" | "paused" | "active";
  mode: "sandbox" | "live";
  metaCampaignId?: string;
  dailyBudgetInr: number;
  targetCplInr: number;
  audienceSummary: string;
  adVariations: { hook: string; primaryText: string; headline: string; cta: string; imagePrompt: string }[];
  metrics: { spendInr: number; impressions: number; clicks: number; leads: number; cplInr: number };
  lastAutopilotNote: string;
  createdAt: string;
}

interface LocalDB {
  users: UserRecord[];
  workspaces: WorkspaceRecord[];
  members: WorkspaceMember[];
  creditTransactions: CreditTransaction[];
  clients: ClientRecord[];
  assets: AssetRecord[];
  leads: LeadRecord[];
  tasks: TaskRecord[];
  appointments: AppointmentRecord[];
  invoices: InvoiceRecord[];
  workflows: WorkflowRecord[];
  academyProgress: AcademyProgressRecord[];
  metaConfigs: MetaConfigRecord[];
  metaCampaigns: MetaCampaignRecord[];
}

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "digitalmasw-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");
const SESSION_COOKIE = "digitalmasw_session";

function getSecret(): string {
  return process.env.SESSION_SECRET || "digitalmasw-dev-secret-key";
}

export function hashPassword(password: string): string {
  return crypto.createHmac("sha256", getSecret()).update(password).digest("hex");
}

function signSession(userId: string): string {
  const sig = crypto.createHmac("sha256", getSecret()).update(userId).digest("hex");
  return `${userId}.${sig}`;
}

function verifySession(token: string | undefined): string | null {
  if (!token || !token.includes(".")) return null;
  const [userId, sig] = token.split(".");
  if (!userId || !sig) return null;
  const expected = crypto.createHmac("sha256", getSecret()).update(userId).digest("hex");
  try {
    if (crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return userId;
    }
  } catch {
    return null;
  }
  return null;
}

function emptyDb(): LocalDB {
  return {
    users: [],
    workspaces: [],
    members: [],
    creditTransactions: [],
    clients: [],
    assets: [],
    leads: [],
    tasks: [],
    appointments: [],
    invoices: [],
    workflows: [],
    academyProgress: [],
    metaConfigs: [],
    metaCampaigns: [],
  };
}

function ensureFounderSeed(db: LocalDB): boolean {
  const founderEmail = process.env.FOUNDER_EMAIL?.trim().toLowerCase();
  const founderPassword = process.env.FOUNDER_PASSWORD?.trim();
  if (!founderEmail || !founderPassword) return false;
  if (db.users.some((u) => u.email === founderEmail)) return false;

  const now = new Date().toISOString();
  const userId = "usr_founder01";
  const wsId = "ws_agency01";
  const clientId = "cli_smile01";
  db.users.push({
    id: userId,
    email: founderEmail,
    name: "DigitalMasW Founder",
    passwordHash: hashPassword(founderPassword),
    sourceAttribution: "founder",
    createdAt: now,
  });
  db.workspaces.push({
    id: wsId,
    ownerId: userId,
    name: "DigitalMasW Agency OS",
    plan: "agency",
    creditBalance: 10000,
    dailyCreditLimit: 5000,
    createdAt: now,
  });
  db.members.push({
    id: "mem_founder01",
    workspaceId: wsId,
    email: founderEmail,
    name: "DigitalMasW Founder",
    role: "owner",
    status: "active",
    createdAt: now,
  });
  db.creditTransactions.push({
    id: "tx_founder01",
    workspaceId: wsId,
    userId,
    kind: "plan_grant",
    amount: 10000,
    module: "onboarding",
    note: "Founder Full Agency Workspace (never expires)",
    createdAt: now,
  });
  db.clients.push({
    id: clientId,
    workspaceId: wsId,
    name: "Smile Dental Studio",
    trade: "Dental clinic",
    city: "Bengaluru",
    offer: "Free 3D Smile Scan + ₹999 Consultation (Credited toward treatment)",
    brandTone: "Warm, reassuring, transparent & modern",
    brandNotes: "Specializes in painless dental implants, Invisalign, and smile makeovers. Open Mon–Sat 10 AM – 8 PM.",
    whatsappNumber: "919811309696",
    baselineEnquiries: 14,
    baselineBookings: 5,
    publicSlug: "smile-dental",
    portalToken: "smile-dental-portal",
    retainerInr: 30000,
    createdAt: now,
  });
  db.assets.push({
    id: "ast_smileweb01",
    workspaceId: wsId,
    clientId,
    studio: "website",
    title: "Smile Dental — 3D Smile Assessment Landing Page",
    prompt: "Landing page for Smile Dental Studio",
    content: JSON.stringify({
      headline: "See Your Future Smile in 5 Minutes—Without Guesswork.",
      subheadline: "Book a Free 3D Digital Smile Scan + ₹999 Specialist Consultation at Smile Dental Studio, Bengaluru.",
      ctaText: "Book My ₹999 Smile Scan",
      highlights: [
        "100% Painless 3D Intraoral Scanning",
        "Transparent Treatment Plan Before You Commit",
        "Open Mon–Sat 10 AM – 8 PM · Same-Week Slots",
      ],
      faqs: [
        { q: "Is the ₹999 fee adjusted if I proceed?", a: "Yes, 100% is credited toward any aligner or implant plan." },
        { q: "How long does the scan take?", a: "Just 5 minutes with zero messy dental impressions." },
      ],
    }),
    creditsUsed: 0,
    createdAt: now,
  });
  db.tasks.push({
    id: "tsk_01",
    workspaceId: wsId,
    clientId,
    title: "Share Smile Dental live link with client",
    dueDate: now.slice(0, 10),
    status: "open",
    createdAt: now,
  });
  db.invoices.push({
    id: "inv_01",
    workspaceId: wsId,
    clientId,
    invoiceNumber: "DM-2026-001",
    amountInr: 30000,
    gstRate: 18,
    status: "paid",
    notes: "Monthly AI Growth Retainer",
    createdAt: now,
  });
  db.workflows.push({
    id: "wf_01",
    workspaceId: wsId,
    clientId,
    name: "Instant 30-Second Lead Reply Drafter",
    triggerEvent: "new_lead",
    channel: "whatsapp_draft",
    webhookUrl: "",
    templatePrompt: "Greet lead by first name and confirm ₹999 3D Smile Scan offer.",
    enabled: true,
    createdAt: now,
  });
  return true;
}

export function readDb(): LocalDB {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = emptyDb();
    ensureFounderSeed(initial);
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    const parsed = { ...emptyDb(), ...JSON.parse(raw) } as LocalDB;
    if (ensureFounderSeed(parsed)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(parsed, null, 2), "utf-8");
    }
    return parsed;
  } catch {
    const initial = emptyDb();
    ensureFounderSeed(initial);
    return initial;
  }
}

export function writeDb(db: LocalDB): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export function uid(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42) || "client";
}

export function seedStarterDataForWorkspace(
  db: LocalDB,
  workspaceId: string,
  userId: string,
  userEmail: string,
  userName: string
): void {
  const now = new Date().toISOString();
  db.members.push({
    id: uid("mem"),
    workspaceId,
    email: userEmail,
    name: userName || "Founder",
    role: "owner",
    status: "active",
    createdAt: now,
  });

  db.creditTransactions.push({
    id: uid("tx"),
    workspaceId,
    userId,
    kind: "trial_grant",
    amount: 100,
    module: "onboarding",
    note: "Welcome trial credits (never expire)",
    createdAt: now,
  });

  const baseSlug = `smile-dental-${workspaceId.slice(-4)}`;
  const clientId = uid("cli");
  db.clients.push({
    id: clientId,
    workspaceId,
    name: "Smile Dental Studio",
    trade: "Dental clinic",
    city: "Bengaluru",
    offer: "Free 3D Smile Scan + ₹999 Consultation (Credited toward treatment)",
    brandTone: "Warm, reassuring, transparent & modern",
    brandNotes: "Specializes in painless dental implants, Invisalign, and smile makeovers. Open Mon–Sat 10 AM – 8 PM.",
    whatsappNumber: "919811309696",
    baselineEnquiries: 14,
    baselineBookings: 5,
    publicSlug: baseSlug,
    portalToken: `portal-${workspaceId.slice(-6)}`,
    retainerInr: 30000,
    createdAt: now,
  });

  db.assets.push({
    id: uid("ast"),
    workspaceId,
    clientId,
    studio: "website",
    title: "Smile Dental — 3D Smile Assessment Landing Page",
    prompt: "Landing page for Smile Dental Studio's ₹999 3D Smile Scan offer.",
    content: JSON.stringify({
      headline: "See Your Future Smile in 5 Minutes—Without Guesswork.",
      subheadline:
        "Book a Free 3D Digital Smile Scan + ₹999 Specialist Consultation at Smile Dental Studio, Bengaluru (credited 100% toward your treatment).",
      ctaText: "Book My ₹999 Smile Scan",
      highlights: [
        "100% Painless 3D Intraoral Scanning",
        "Transparent Treatment Plan Before You Commit",
        "Open Mon–Sat 10 AM – 8 PM · Same-Week Slots",
      ],
      faqs: [
        { q: "Is the ₹999 fee adjusted if I proceed?", a: "Yes, 100% of your consultation fee is credited toward any aligner or implant plan." },
        { q: "How long does the scan take?", a: "Just 5 minutes with zero messy dental putty impressions." },
      ],
    }),
    creditsUsed: 0,
    createdAt: now,
  });

  db.leads.push(
    {
      id: uid("lead"),
      workspaceId,
      clientId,
      name: "Ananya Verma",
      phone: "919876543210",
      email: "ananya.verma@example.com",
      message: "Looking for invisible aligners cost and weekend slot.",
      source: "landing_page",
      stage: "new",
      aiReplyDraft:
        "Hi Ananya! Thanks for reaching out to Smile Dental Studio 😊 We have weekend slots open this Saturday for your Free 3D Smile Scan + ₹999 consultation (100% credited toward aligners). Would 11:30 AM or 4:00 PM work better for you?",
      createdAt: now,
    },
    {
      id: uid("lead"),
      workspaceId,
      clientId,
      name: "Rohan Mehta",
      phone: "919811223344",
      email: "rohan.m@example.com",
      message: "Enquiring for father's dental implant consultation.",
      source: "whatsapp_qr",
      stage: "booked",
      aiReplyDraft:
        "Hello Rohan! We've confirmed your father's implant assessment slot. Let us know if you need clinic directions on WhatsApp.",
      createdAt: now,
    }
  );

  db.workflows.push({
    id: uid("wf"),
    workspaceId,
    clientId,
    name: "Instant 30-Second Lead Reply Drafter",
    triggerEvent: "new_lead",
    channel: "whatsapp_draft",
    webhookUrl: "",
    templatePrompt: "Greet lead by first name, confirm client's core offer, and propose 2 specific slot timings.",
    enabled: true,
    createdAt: now,
  });

  db.tasks.push({
    id: uid("tsk"),
    workspaceId,
    clientId,
    title: "Publish Meta campaign with UTM link from Campaign Builder",
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
    status: "open",
    createdAt: now,
  });

  db.appointments.push({
    id: uid("apt"),
    workspaceId,
    clientId,
    leadName: "Rohan Mehta",
    scheduledFor: "Tomorrow · 11:30 AM",
    channel: "Clinic Visit",
    notes: "Implant 3D scan + pricing walkthrough",
    createdAt: now,
  });

  db.invoices.push({
    id: uid("inv"),
    workspaceId,
    clientId,
    invoiceNumber: "DM-2026-001",
    amountInr: 30000,
    gstRate: 18,
    status: "paid",
    notes: "Monthly Growth Retainer — Ads, Page & Lead Automation",
    createdAt: now,
  });
}

export async function getSessionUser(): Promise<UserRecord | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const userId = verifySession(token);
  if (!userId) return null;
  const db = readDb();
  return db.users.find((u) => u.id === userId) || null;
}

export async function setSessionCookie(userId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, signSession(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export function getUserWorkspace(db: LocalDB, userId: string): WorkspaceRecord | null {
  const owned = db.workspaces.find((w) => w.ownerId === userId);
  if (owned) return owned;
  const user = db.users.find((u) => u.id === userId);
  if (!user) return null;
  const membership = db.members.find((m) => m.email.toLowerCase() === user.email.toLowerCase() && m.status === "active");
  if (!membership) return null;
  return db.workspaces.find((w) => w.id === membership.workspaceId) || null;
}

export function getDailyCreditsUsed(db: LocalDB, workspaceId: string): number {
  const today = new Date().toISOString().slice(0, 10);
  const reserves = db.creditTransactions.filter(
    (t) => t.workspaceId === workspaceId && t.kind === "reserve" && t.createdAt.startsWith(today)
  );
  const refunds = db.creditTransactions.filter(
    (t) => t.workspaceId === workspaceId && t.kind === "refund" && t.createdAt.startsWith(today)
  );
  const spent = reserves.reduce((acc, t) => acc + Math.abs(t.amount), 0);
  const returned = refunds.reduce((acc, t) => acc + Math.abs(t.amount), 0);
  return Math.max(0, spent - returned);
}

export function reserveCredits(
  db: LocalDB,
  workspaceId: string,
  userId: string,
  amount: number,
  module: string,
  note: string
): { ok: true } | { ok: false; error: string } {
  const ws = db.workspaces.find((w) => w.id === workspaceId);
  if (!ws) return { ok: false, error: "Workspace not found." };
  if (ws.creditBalance < amount) {
    return { ok: false, error: `Not enough credits (need ${amount}, available ${ws.creditBalance}).` };
  }
  const usedToday = getDailyCreditsUsed(db, workspaceId);
  if (usedToday + amount > ws.dailyCreditLimit) {
    return { ok: false, error: `Daily credit limit (${ws.dailyCreditLimit}/day) reached.` };
  }
  ws.creditBalance -= amount;
  db.creditTransactions.unshift({
    id: uid("tx"),
    workspaceId,
    userId,
    kind: "reserve",
    amount: -amount,
    module,
    note,
    createdAt: new Date().toISOString(),
  });
  return { ok: true };
}

export function commitCredits(
  db: LocalDB,
  workspaceId: string,
  userId: string,
  module: string,
  note: string
): void {
  db.creditTransactions.unshift({
    id: uid("tx"),
    workspaceId,
    userId,
    kind: "commit",
    amount: 0,
    module,
    note,
    createdAt: new Date().toISOString(),
  });
}

export function refundCredits(
  db: LocalDB,
  workspaceId: string,
  userId: string,
  amount: number,
  module: string,
  note: string
): void {
  const ws = db.workspaces.find((w) => w.id === workspaceId);
  if (!ws) return;
  ws.creditBalance += amount;
  db.creditTransactions.unshift({
    id: uid("tx"),
    workspaceId,
    userId,
    kind: "refund",
    amount,
    module,
    note,
    createdAt: new Date().toISOString(),
  });
}
