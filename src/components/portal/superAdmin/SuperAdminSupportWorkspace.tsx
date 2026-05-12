"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserRound,
} from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import { readSuperAdminSchools } from "@/lib/demoData/superAdminSchoolsStore";
import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";
import {
  SUPER_ADMIN_TICKETS_EVENT,
  createTicketDraft,
  deleteTicket,
  postTicketMessage,
  readSupportTickets,
  ticketsSummary,
  updateTicketStatus,
  upsertTicket,
  type SupportTicket,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/demoData/superAdminSupportStore";

type StatusFilter = "ALL" | TicketStatus;
type PriorityFilter = "ALL" | TicketPriority;

function Pill({ tone, children }: { tone: "ok" | "warn" | "bad" | "muted"; children: string }) {
  const cls =
    tone === "ok"
      ? "bg-emerald-500/12 text-emerald-900"
      : tone === "warn"
        ? "bg-amber-500/12 text-amber-900"
        : tone === "bad"
          ? "bg-rose-500/12 text-rose-900"
          : "bg-slate-500/10 text-slate-700";
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${cls}`}>{children}</span>;
}

function priorityTone(p: TicketPriority): "ok" | "warn" | "bad" | "muted" {
  if (p === "CRITICAL") return "bad";
  if (p === "HIGH") return "warn";
  if (p === "MEDIUM") return "muted";
  return "muted";
}

function statusTone(s: TicketStatus): "ok" | "warn" | "bad" | "muted" {
  if (s === "RESOLVED" || s === "CLOSED") return "ok";
  if (s === "WAITING_ON_SCHOOL") return "warn";
  if (s === "IN_PROGRESS") return "muted";
  return "bad";
}

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-900/10 bg-slate-50 px-4 py-3">
          <p className="text-sm font-semibold text-slate-900">{title}</p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-900/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
        <div className="max-h-[calc(100vh-12rem)] overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}

function TicketEditor({
  initial,
  canWrite,
  onClose,
}: {
  initial: SupportTicket;
  canWrite: boolean;
  onClose: () => void;
}) {
  const schools = readSuperAdminSchools();
  const [d, setD] = useState<SupportTicket>(initial);
  const [reply, setReply] = useState("");

  const syncSchool = (schoolId: string) => {
    const s = schools.find((x) => x.id === schoolId);
    setD((x) => ({ ...x, schoolId, schoolName: s?.schoolName ?? "Unknown school" }));
  };

  return (
    <ModalShell title="Support ticket" onClose={onClose}>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-1">
          <div>
            <label className="text-[11px] font-semibold text-slate-700">School</label>
            <select
              value={d.schoolId}
              onChange={(e) => syncSchool(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              disabled={!canWrite}
            >
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.schoolName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Subject</label>
            <input
              value={d.subject}
              onChange={(e) => setD((x) => ({ ...x, subject: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              disabled={!canWrite}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-700">Priority</label>
              <select
                value={d.priority}
                onChange={(e) => setD((x) => ({ ...x, priority: e.target.value as TicketPriority }))}
                className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
                disabled={!canWrite}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-700">Status</label>
              <select
                value={d.status}
                onChange={(e) => setD((x) => ({ ...x, status: e.target.value as TicketStatus }))}
                className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
                disabled={!canWrite}
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="WAITING_ON_SCHOOL">Waiting on school</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Assigned to</label>
            <input
              value={d.assignedTo}
              onChange={(e) => setD((x) => ({ ...x, assignedTo: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Internal notes</label>
            <textarea
              value={d.internalNotes}
              onChange={(e) => setD((x) => ({ ...x, internalNotes: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              rows={4}
              disabled={!canWrite}
            />
          </div>
          <button
            type="button"
            disabled={!canWrite}
            onClick={() => {
              if (!d.subject.trim()) return alert("Subject required.");
              upsertTicket(d);
              onClose();
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Save ticket
          </button>
        </div>

        <div className="space-y-3 lg:col-span-2">
          <div className="rounded-2xl border border-slate-900/10 bg-white p-3">
            <p className="text-xs font-semibold text-slate-800">Conversation</p>
            <p className="mt-1 text-xs text-slate-600">
              Demo chat log. In production this is a real-time channel.
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-900/10 bg-white p-3">
            {d.messages.length === 0 ? (
              <p className="text-sm text-slate-600">No messages yet.</p>
            ) : (
              d.messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl border px-3 py-2 text-sm ${
                    m.author === "SAAS"
                      ? "border-cyan-500/20 bg-cyan-50"
                      : "border-slate-900/10 bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <UserRound className="h-3.5 w-3.5" /> {m.author}
                    </span>
                    <span className="font-mono">{m.atISO.slice(0, 16).replace("T", " ")}</span>
                  </div>
                  <p className="mt-1 text-slate-800">{m.body}</p>
                </div>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-slate-900/10 bg-white p-3">
            <label className="text-[11px] font-semibold text-slate-700">Reply as SaaS</label>
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              placeholder="Type a response…"
              disabled={!canWrite}
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                disabled={!canWrite}
                onClick={() => setReply("")}
                className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={!canWrite}
                onClick={() => {
                  if (!reply.trim()) return;
                  postTicketMessage(d.id, "SAAS", reply.trim());
                  setReply("");
                  // Refresh local ticket state
                  const updated = readSupportTickets().find((t) => t.id === d.id);
                  if (updated) setD(updated);
                }}
                className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                Send reply
              </button>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

export function SuperAdminSupportWorkspace() {
  const { permissions } = useSuperAdminAccessControl();
  const canWrite = permissions.has("saas.support.write");

  const [bump, setBump] = useState(0);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [priority, setPriority] = useState<PriorityFilter>("ALL");
  const [school, setSchool] = useState<string>("ALL");
  const [edit, setEdit] = useState<SupportTicket | null>(null);

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_TICKETS_EVENT, fn);
    return () => window.removeEventListener(SUPER_ADMIN_TICKETS_EVENT, fn);
  }, []);

  const schools = useMemo(() => readSuperAdminSchools(), [bump]);
  const summary = useMemo(() => ticketsSummary(), [bump]);
  const tickets = useMemo(() => readSupportTickets(), [bump]);

  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return tickets.filter((t) => {
      if (status !== "ALL" && t.status !== status) return false;
      if (priority !== "ALL" && t.priority !== priority) return false;
      if (school !== "ALL" && t.schoolId !== school) return false;
      if (!qq) return true;
      return (
        t.subject.toLowerCase().includes(qq) ||
        t.schoolName.toLowerCase().includes(qq) ||
        t.category.toLowerCase().includes(qq) ||
        t.assignedTo.toLowerCase().includes(qq)
      );
    });
  }, [tickets, q, status, priority, school]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Tickets" value={String(summary.total)} hint="All cases" icon={<MessageSquare className="h-5 w-5" />} />
        <StatCard label="Open" value={String(summary.open)} hint="New" icon={<ShieldOff className="h-5 w-5" />} />
        <StatCard label="In progress" value={String(summary.inProgress)} hint="Being worked" icon={<ShieldCheck className="h-5 w-5" />} />
        <StatCard label="Critical" value={String(summary.critical)} hint="Urgent cases" icon={<ShieldOff className="h-5 w-5" />} />
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search subject, school, category, assignee…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All schools</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.schoolName}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All statuses</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="WAITING_ON_SCHOOL">Waiting on school</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as PriorityFilter)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All priority</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
            <button
              type="button"
              disabled={!canWrite}
              onClick={() => setEdit(createTicketDraft())}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              title={canWrite ? undefined : "Needs saas.support.write"}
            >
              <Plus className="h-4 w-4" /> New ticket
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Ticket</th>
                <th className="px-4 py-3 font-semibold">School</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Priority</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Assigned</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} className="border-t border-slate-900/5">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{t.subject || "(No subject)"}</p>
                    <p className="text-xs text-slate-500 font-mono">{t.id.slice(0, 12)}…</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{t.schoolName}</td>
                  <td className="px-4 py-3 text-slate-700">{t.category}</td>
                  <td className="px-4 py-3">
                    <Pill tone={priorityTone(t.priority)}>{t.priority}</Pill>
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={statusTone(t.status)}>{t.status}</Pill>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{t.assignedTo}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEdit(t)}
                        className="rounded-lg border border-slate-900/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Open
                      </button>
                      {canWrite ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (!window.confirm(`Delete ticket “${t.subject || t.id}”?`)) return;
                            deleteTicket(t.id);
                          }}
                          className="rounded-lg border border-slate-900/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr className="border-t border-slate-900/5">
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-600">
                    No tickets match filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        {!canWrite ? (
          <p className="mt-3 text-xs text-slate-600">
            Create/update/reply requires <span className="font-mono">saas.support.write</span>.
          </p>
        ) : null}
      </div>

      {edit ? (
        <TicketEditor initial={edit} canWrite={canWrite} onClose={() => setEdit(null)} />
      ) : null}
    </div>
  );
}

