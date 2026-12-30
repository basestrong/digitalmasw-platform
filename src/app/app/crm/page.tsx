"use client";

import { useState } from "react";
import { MessageCircle, Sparkles, CheckSquare, Calendar, FileText, Send } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";

const STAGES: Array<"new" | "contacted" | "booked" | "won" | "lost"> = [
  "new",
  "contacted",
  "booked",
  "won",
  "lost",
];

export default function CrmPage() {
  const { data, activeClient, refresh } = useWorkspace();
  const [tab, setTab] = useState<"leads" | "tasks" | "appointments" | "invoices">("leads");
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadMsg, setLeadMsg] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [aptLead, setAptLead] = useState("");
  const [aptTime, setAptTime] = useState("");
  const [invAmount, setInvAmount] = useState("30000");
  const [busyId, setBusyId] = useState("");

  if (!data || !activeClient) return null;

  const leads = data.leads.filter((l) => l.clientId === activeClient.id);
  const tasks = data.tasks.filter((t) => t.clientId === activeClient.id);
  const appointments = data.appointments.filter((a) => a.clientId === activeClient.id);
  const invoices = data.invoices.filter((i) => i.clientId === activeClient.id);
  const activeHook = data.workflows.find(
    (w) => w.clientId === activeClient.id && w.enabled && w.webhookUrl
  );

  const callCrm = async (payload: Record<string, unknown>) => {
    await fetch("/api/crm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    await refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">CRM, Follow-ups &amp; Billing</h1>
          <p className="text-sm text-slate-500">Client workspace: <strong>{activeClient.name}</strong></p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["leads", "tasks", "appointments", "invoices"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${
                tab === t ? "bg-[#0f172a] text-white" : "bg-white border border-purple-200 text-slate-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === "leads" && (
        <div className="space-y-6">
          {/* Quick Add Lead */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!leadName.trim()) return;
              await callCrm({
                action: "add_lead",
                clientId: activeClient.id,
                name: leadName,
                phone: leadPhone,
                message: leadMsg,
              });
              setLeadName("");
              setLeadPhone("");
              setLeadMsg("");
            }}
            className="grid gap-3 md:grid-cols-4 rounded-3xl border border-purple-200 bg-white p-4"
          >
            <input value={leadName} onChange={(e) => setLeadName(e.target.value)} placeholder="Lead Name" className="rounded-xl border border-purple-200 px-3 py-2 text-xs" required />
            <input value={leadPhone} onChange={(e) => setLeadPhone(e.target.value)} placeholder="WhatsApp / Phone" className="rounded-xl border border-purple-200 px-3 py-2 text-xs" />
            <input value={leadMsg} onChange={(e) => setLeadMsg(e.target.value)} placeholder="Enquiry Note" className="rounded-xl border border-purple-200 px-3 py-2 text-xs" />
            <button type="submit" className="glossy-btn rounded-xl py-2 text-xs font-extrabold text-white">
              + Add Lead
            </button>
          </form>

          {/* Leads Pipeline */}
          <div className="space-y-4">
            {leads.map((lead) => {
              const cleanPhone = lead.phone.replace(/\D/g, "");
              const waHref = `https://wa.me/${cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`}?text=${encodeURIComponent(lead.aiReplyDraft)}`;
              return (
                <div key={lead.id} className="rounded-3xl border border-purple-200 bg-white p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold">{lead.name}</h3>
                      <p className="text-xs text-slate-500">
                        {lead.phone || "No phone"} · Source: {lead.source}
                      </p>
                    </div>
                    <select
                      value={lead.stage}
                      onChange={(e) => callCrm({ action: "update_stage", leadId: lead.id, stage: e.target.value })}
                      className="rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-bold uppercase text-purple-900"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  {lead.message && <p className="text-xs text-slate-700 bg-slate-50 rounded-xl p-3">&ldquo;{lead.message}&rdquo;</p>}

                  <div className="rounded-2xl border border-purple-100 bg-purple-50/60 p-4 space-y-2">
                    <p className="text-[11px] font-bold uppercase text-purple-700">AI Follow-up Draft</p>
                    <p className="text-xs text-slate-800">{lead.aiReplyDraft}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {cleanPhone && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => callCrm({ action: "update_stage", leadId: lead.id, stage: lead.stage === "new" ? "contacted" : lead.stage })}
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> Send on WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={busyId === lead.id}
                        onClick={async () => {
                          setBusyId(lead.id);
                          await callCrm({ action: "draft_reply", leadId: lead.id });
                          setBusyId("");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-purple-300 bg-white px-3.5 py-1.5 text-xs font-bold text-purple-900"
                      >
                        <Sparkles className="h-3.5 w-3.5" /> {busyId === lead.id ? "Drafting..." : "Re-draft with AI"}
                      </button>
                      {activeHook && (
                        <button
                          type="button"
                          onClick={() =>
                            callCrm({ action: "dispatch_webhook", leadId: lead.id, webhookUrl: activeHook.webhookUrl })
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0f172a] px-3.5 py-1.5 text-xs font-bold text-white"
                        >
                          <Send className="h-3.5 w-3.5" /> Fire Webhook
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "tasks" && (
        <div className="rounded-3xl border border-purple-200 bg-white p-6 space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!taskTitle.trim()) return;
              await callCrm({ action: "add_task", clientId: activeClient.id, title: taskTitle });
              setTaskTitle("");
            }}
            className="flex gap-2"
          >
            <input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="New agency task..." className="flex-1 rounded-xl border border-purple-200 px-3 py-2 text-sm" />
            <button type="submit" className="glossy-btn rounded-xl px-5 py-2 text-xs font-extrabold text-white">Add Task</button>
          </form>
          {tasks.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => callCrm({ action: "toggle_task", taskId: t.id })}
              className="flex w-full items-center justify-between rounded-2xl border border-purple-100 p-3 text-left text-sm"
            >
              <span className={`inline-flex items-center gap-2 ${t.status === "done" ? "line-through text-slate-400" : "font-semibold"}`}>
                <CheckSquare className="h-4 w-4 text-purple-600" /> {t.title}
              </span>
              <span className="text-xs text-slate-400">{t.dueDate}</span>
            </button>
          ))}
        </div>
      )}

      {tab === "appointments" && (
        <div className="rounded-3xl border border-purple-200 bg-white p-6 space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await callCrm({ action: "add_appointment", clientId: activeClient.id, leadName: aptLead, scheduledFor: aptTime });
              setAptLead("");
              setAptTime("");
            }}
            className="grid gap-2 sm:grid-cols-3"
          >
            <input value={aptLead} onChange={(e) => setAptLead(e.target.value)} placeholder="Patient / Lead Name" className="rounded-xl border border-purple-200 px-3 py-2 text-xs" required />
            <input value={aptTime} onChange={(e) => setAptTime(e.target.value)} placeholder="Slot (e.g., Fri 4:00 PM)" className="rounded-xl border border-purple-200 px-3 py-2 text-xs" required />
            <button type="submit" className="glossy-btn rounded-xl py-2 text-xs font-extrabold text-white">Book Appointment</button>
          </form>
          {appointments.map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-2xl border border-purple-100 p-3 text-sm">
              <span className="inline-flex items-center gap-2 font-bold">
                <Calendar className="h-4 w-4 text-purple-600" /> {a.leadName}
              </span>
              <span className="text-xs font-semibold text-purple-700">{a.scheduledFor} ({a.channel})</span>
            </div>
          ))}
        </div>
      )}

      {tab === "invoices" && (
        <div className="rounded-3xl border border-purple-200 bg-white p-6 space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await callCrm({ action: "create_invoice", clientId: activeClient.id, amountInr: Number(invAmount) || 30000 });
            }}
            className="flex gap-2"
          >
            <input type="number" value={invAmount} onChange={(e) => setInvAmount(e.target.value)} className="w-40 rounded-xl border border-purple-200 px-3 py-2 text-sm" />
            <button type="submit" className="glossy-btn rounded-xl px-5 py-2 text-xs font-extrabold text-white">Create GST Retainer Invoice</button>
          </form>
          {invoices.map((inv) => (
            <div key={inv.id} className="flex items-center justify-between rounded-2xl border border-purple-100 p-3 text-sm">
              <span className="inline-flex items-center gap-2 font-bold">
                <FileText className="h-4 w-4 text-purple-600" /> {inv.invoiceNumber} · ₹{inv.amountInr.toLocaleString("en-IN")} + {inv.gstRate}% GST
              </span>
              <button
                type="button"
                onClick={() => callCrm({ action: "mark_invoice_paid", invoiceId: inv.id })}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  inv.status === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                }`}
              >
                {inv.status}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
