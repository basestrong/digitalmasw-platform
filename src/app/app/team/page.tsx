"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { useWorkspace } from "@/components/WorkspaceProvider";

export default function TeamPage() {
  const { data, refresh } = useWorkspace();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"admin" | "editor" | "viewer">("editor");

  if (!data) return null;

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "invite_member", email, name, role }),
    });
    setEmail("");
    setName("");
    await refresh();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black">Team &amp; Role Permissions</h1>
        <p className="text-sm text-slate-500">Invite copywriters, designers, or account managers to share your Agency credit wallet.</p>
      </div>

      <form onSubmit={invite} className="rounded-3xl border border-purple-200 bg-white p-6 grid gap-3 sm:grid-cols-4">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Member Name" className="rounded-xl border border-purple-200 px-3 py-2 text-sm" />
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teammate@agency.com" className="rounded-xl border border-purple-200 px-3 py-2 text-sm" />
        <select value={role} onChange={(e) => setRole(e.target.value as "admin" | "editor" | "viewer")} className="rounded-xl border border-purple-200 px-3 py-2 text-sm">
          <option value="admin">Admin</option>
          <option value="editor">Editor</option>
          <option value="viewer">Viewer</option>
        </select>
        <button type="submit" className="glossy-btn inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold text-white">
          <UserPlus className="h-3.5 w-3.5" /> Add Member
        </button>
      </form>

      <div className="space-y-2.5">
        {data.members.map((m) => (
          <div key={m.id} className="flex items-center justify-between rounded-2xl border border-purple-200 bg-white px-5 py-3.5 text-sm">
            <div>
              <p className="font-extrabold">{m.name}</p>
              <p className="text-xs text-slate-500">{m.email}</p>
            </div>
            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold uppercase text-purple-900">
              {m.role}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
