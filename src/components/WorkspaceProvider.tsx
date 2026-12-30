"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Sparkles,
  Users,
  Workflow,
  Briefcase,
  UserPlus,
  Coins,
  GraduationCap,
  LogOut,
  ExternalLink,
  Megaphone,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import type {
  AppointmentRecord,
  AssetRecord,
  ClientRecord,
  CreditTransaction,
  InvoiceRecord,
  LeadRecord,
  TaskRecord,
  WorkflowRecord,
  WorkspaceMember,
  WorkspaceRecord,
} from "@/lib/store";

export interface WorkspacePayload {
  user: { id: string; email: string; name: string };
  workspace: WorkspaceRecord;
  dailyCreditsUsed: number;
  clients: ClientRecord[];
  assets: AssetRecord[];
  leads: LeadRecord[];
  tasks: TaskRecord[];
  appointments: AppointmentRecord[];
  invoices: InvoiceRecord[];
  workflows: WorkflowRecord[];
  members: WorkspaceMember[];
  creditTransactions: CreditTransaction[];
}

interface WorkspaceContextValue {
  data: WorkspacePayload | null;
  loading: boolean;
  activeClient: ClientRecord | null;
  setActiveClientId: (id: string) => void;
  refresh: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue>({
  data: null,
  loading: true,
  activeClient: null,
  setActiveClientId: () => undefined,
  refresh: async () => undefined,
});

export function useWorkspace() {
  return useContext(WorkspaceContext);
}

const NAV_ITEMS = [
  { href: "/app", label: "Overview", icon: LayoutDashboard },
  { href: "/app/studio", label: "AI Studios", icon: Sparkles },
  { href: "/app/meta-ads", label: "Meta Ads AI", icon: Megaphone },
  { href: "/app/crm", label: "CRM & Leads", icon: Users },
  { href: "/app/workflows", label: "Workflows", icon: Workflow },
  { href: "/app/clients", label: "Clients & Brand", icon: Briefcase },
  { href: "/app/team", label: "Team", icon: UserPlus },
  { href: "/app/credits", label: "Credits & Plan", icon: Coins },
  { href: "/learn", label: "Academy", icon: GraduationCap },
];

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [data, setData] = useState<WorkspacePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeClientId, setActiveClientIdState] = useState("");

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/workspace", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/login?next=/app");
        return;
      }
      if (!res.ok) return;
      const payload = (await res.json()) as WorkspacePayload;
      setData(payload);

      const saved =
        typeof window !== "undefined" ? window.localStorage.getItem("digitalmasw_client") : null;
      const validSaved = payload.clients.find((c) => c.id === saved);
      setActiveClientIdState(validSaved?.id || payload.clients[0]?.id || "");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setActiveClientId = (id: string) => {
    setActiveClientIdState(id);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("digitalmasw_client", id);
    }
  };

  const activeClient = data?.clients.find((c) => c.id === activeClientId) || data?.clients[0] || null;

  const logout = async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    router.push("/login");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-purple-50/40 text-sm font-bold text-purple-800">
        Loading DigitalMasW Agency OS...
      </div>
    );
  }

  if (!data) return null;

  return (
    <WorkspaceContext.Provider value={{ data, loading, activeClient, setActiveClientId, refresh }}>
      <div className="min-h-screen bg-slate-50 lg:flex">
        {/* Sidebar */}
        <aside className="w-full border-b border-slate-800 bg-[#0b1220] text-white lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r flex flex-col justify-between p-4 sm:p-5">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <BrandLogo dark />
              <span className="rounded-full bg-purple-500/25 px-2.5 py-0.5 text-[10px] font-bold uppercase text-purple-200">
                {data.workspace.plan}
              </span>
            </div>

            {/* Active Client Switcher */}
            <div className="rounded-2xl bg-white/10 p-3 space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                Active Client Workspace
              </label>
              <select
                value={activeClient?.id || ""}
                onChange={(e) => setActiveClientId(e.target.value)}
                className="w-full rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white outline-none border border-white/15"
              >
                {data.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.city || c.trade})
                  </option>
                ))}
              </select>
              {activeClient && (
                <div className="flex items-center gap-3 pt-1 text-[11px] text-purple-200">
                  <Link href={`/p/${activeClient.publicSlug}`} prefetch={false} target="_blank" className="inline-flex items-center gap-1 hover:text-white">
                    Live Page <ExternalLink className="h-3 w-3" />
                  </Link>
                  <Link href={`/portal/${activeClient.portalToken}`} prefetch={false} target="_blank" className="inline-flex items-center gap-1 hover:text-white">
                    Client Portal <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              )}
            </div>

            {/* Nav — horizontally scrollable row on small mobile, clean vertical stack on desktop */}
            <nav className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-sky-100 hover:bg-white/10 transition whitespace-nowrap"
                  >
                    <Icon className="h-4 w-4 text-sky-400" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Credit Wallet + User Footer */}
          <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
            <Link
              href="/app/credits"
              className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-purple-600/50 to-fuchsia-600/40 px-4 py-3 border border-purple-400/30 hover:border-purple-300"
            >
              <div>
                <p className="text-[10px] font-bold uppercase text-purple-200">Credit Balance</p>
                <p className="text-lg font-black text-white">{data.workspace.creditBalance} credits</p>
              </div>
              <Coins className="h-5 w-5 text-amber-300" />
            </Link>

            <div className="flex items-center justify-between text-xs text-purple-200/80">
              <span className="truncate max-w-[160px]">{data.user.email}</span>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 text-purple-300 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" /> Out
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10 max-w-6xl">{children}</main>
      </div>
    </WorkspaceContext.Provider>
  );
}
