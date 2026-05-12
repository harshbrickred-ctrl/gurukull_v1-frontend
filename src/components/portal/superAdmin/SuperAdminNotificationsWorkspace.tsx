"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  Mail,
  Plus,
  Search,
  Send,
  Smartphone,
  Trash2,
} from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import { readSuperAdminSchools } from "@/lib/demoData/superAdminSchoolsStore";
import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";
import {
  SUPER_ADMIN_NOTIFICATIONS_EVENT,
  broadcastsSummary,
  cancelBroadcast,
  createBroadcastDraft,
  deleteBroadcast,
  readSuperAdminBroadcasts,
  scheduleBroadcast,
  sendBroadcastNow,
  upsertBroadcast,
  type BroadcastAudience,
  type BroadcastChannel,
  type BroadcastPriority,
  type BroadcastStatus,
  type SuperAdminBroadcast,
} from "@/lib/demoData/superAdminNotificationsStore";

type StatusFilter = "ALL" | BroadcastStatus;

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

function statusTone(s: BroadcastStatus): "ok" | "warn" | "bad" | "muted" {
  if (s === "SENT") return "ok";
  if (s === "SCHEDULED") return "warn";
  if (s === "CANCELLED") return "bad";
  return "muted";
}

function audienceLabel(a: BroadcastAudience, schoolsCount: number): string {
  if (a.kind === "ALL_SCHOOLS") return `All schools (${schoolsCount})`;
  if (a.kind === "PLANS") return `Plans: ${a.planCodes.join(", ")}`;
  return `Selected schools: ${a.schoolIds.length}`;
}

function ChannelChip({ ch }: { ch: BroadcastChannel }) {
  const icon =
    ch === "IN_APP" ? (
      <Bell className="h-3.5 w-3.5" />
    ) : ch === "EMAIL" ? (
      <Mail className="h-3.5 w-3.5" />
    ) : ch === "SMS" ? (
      <Smartphone className="h-3.5 w-3.5" />
    ) : (
      <Smartphone className="h-3.5 w-3.5" />
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">
      {icon} {ch}
    </span>
  );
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
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xl">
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

function Editor({
  initial,
  canWrite,
  onClose,
}: {
  initial: SuperAdminBroadcast;
  canWrite: boolean;
  onClose: () => void;
}) {
  const schools = readSuperAdminSchools();
  const [d, setD] = useState<SuperAdminBroadcast>(initial);
  const [scheduleAt, setScheduleAt] = useState<string>(initial.scheduleAtISO?.slice(0, 16) ?? "");

  const setAudienceKind = (kind: BroadcastAudience["kind"]) => {
    if (kind === "ALL_SCHOOLS") setD((x) => ({ ...x, audience: { kind } }));
    else if (kind === "PLANS") setD((x) => ({ ...x, audience: { kind, planCodes: ["PRO"] } }));
    else setD((x) => ({ ...x, audience: { kind, schoolIds: [] } }));
  };

  const toggleChannel = (ch: BroadcastChannel) => {
    setD((x) => {
      const has = x.channels.includes(ch);
      const next = has ? x.channels.filter((c) => c !== ch) : [...x.channels, ch];
      return { ...x, channels: next };
    });
  };

  const onSave = () => {
    if (!canWrite) return;
    if (!d.title.trim()) return alert("Title required.");
    if (!d.message.trim()) return alert("Message required.");
    if (d.channels.length === 0) return alert("Select at least one channel.");
    upsertBroadcast(d);
    onClose();
  };

  return (
    <ModalShell title="Broadcast" onClose={onClose}>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Title</label>
            <input
              value={d.title}
              onChange={(e) => setD((x) => ({ ...x, title: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Message</label>
            <textarea
              value={d.message}
              onChange={(e) => setD((x) => ({ ...x, message: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              rows={4}
              disabled={!canWrite}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-700">Priority</label>
              <select
                value={d.priority}
                onChange={(e) =>
                  setD((x) => ({ ...x, priority: e.target.value as BroadcastPriority }))
                }
                className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
                disabled={!canWrite}
              >
                <option value="INFO">Info</option>
                <option value="IMPORTANT">Important</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-700">Audience</label>
              <select
                value={d.audience.kind}
                onChange={(e) => setAudienceKind(e.target.value as BroadcastAudience["kind"])}
                className="mt-1 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
                disabled={!canWrite}
              >
                <option value="ALL_SCHOOLS">All schools</option>
                <option value="PLANS">By plan</option>
                <option value="SCHOOLS">Specific schools</option>
              </select>
            </div>
          </div>

          {d.audience.kind === "PLANS" ? (
            <div>
              <label className="text-[11px] font-semibold text-slate-700">Plan codes</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["TRIAL", "BASIC", "PRO", "ENTERPRISE"] as const).map((c) => {
                  const on = d.audience.kind === "PLANS" && d.audience.planCodes.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      disabled={!canWrite}
                      onClick={() =>
                        setD((x) => {
                          if (x.audience.kind !== "PLANS") return x;
                          const has = x.audience.planCodes.includes(c);
                          const planCodes = has
                            ? x.audience.planCodes.filter((p) => p !== c)
                            : [...x.audience.planCodes, c];
                          return { ...x, audience: { kind: "PLANS", planCodes } };
                        })
                      }
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                        on
                          ? "border-cyan-500/30 bg-cyan-50 text-cyan-900"
                          : "border-slate-900/10 bg-white text-slate-700 hover:bg-slate-50"
                      } disabled:opacity-50`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {d.audience.kind === "SCHOOLS" ? (
            <div>
              <label className="text-[11px] font-semibold text-slate-700">Schools</label>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {schools.map((s) => {
                  const on = d.audience.kind === "SCHOOLS" && d.audience.schoolIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={!canWrite}
                      onClick={() =>
                        setD((x) => {
                          if (x.audience.kind !== "SCHOOLS") return x;
                          const has = x.audience.schoolIds.includes(s.id);
                          const schoolIds = has
                            ? x.audience.schoolIds.filter((id) => id !== s.id)
                            : [...x.audience.schoolIds, s.id];
                          return { ...x, audience: { kind: "SCHOOLS", schoolIds } };
                        })
                      }
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                        on
                          ? "border-cyan-500/30 bg-cyan-50 text-cyan-900"
                          : "border-slate-900/10 bg-white text-slate-700 hover:bg-slate-50"
                      } disabled:opacity-50`}
                    >
                      {s.schoolName}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-900/10 bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-800">Channels</p>
            <div className="mt-2 space-y-2">
              {(["IN_APP", "EMAIL", "SMS", "PUSH"] as const).map((ch) => {
                const on = d.channels.includes(ch);
                return (
                  <button
                    key={ch}
                    type="button"
                    disabled={!canWrite}
                    onClick={() => toggleChannel(ch)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold ${
                      on
                        ? "border-cyan-500/30 bg-white text-cyan-900"
                        : "border-slate-900/10 bg-white text-slate-700 hover:bg-slate-50"
                    } disabled:opacity-50`}
                  >
                    <span>{ch}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] ${on ? "bg-cyan-500/10" : "bg-slate-900/5"}`}>
                      {on ? "ON" : "OFF"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-900/10 bg-white p-3">
            <p className="text-xs font-semibold text-slate-800">Schedule</p>
            <p className="mt-1 text-[11px] text-slate-600">Optional: schedule a send (demo).</p>
            <input
              type="datetime-local"
              value={scheduleAt}
              onChange={(e) => setScheduleAt(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
              disabled={!canWrite}
            />
            <button
              type="button"
              disabled={!canWrite}
              onClick={() => {
                if (!scheduleAt) return alert("Pick a schedule time.");
                scheduleBroadcast(d.id, new Date(scheduleAt).toISOString());
                onClose();
              }}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              <CalendarClock className="h-4 w-4" /> Schedule
            </button>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              disabled={!canWrite}
              onClick={onSave}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" /> Save draft
            </button>
            <button
              type="button"
              disabled={!canWrite}
              onClick={() => {
                onSave();
                sendBroadcastNow(d.id);
                onClose();
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              <Send className="h-4 w-4" /> Send now
            </button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

export function SuperAdminNotificationsWorkspace() {
  const { permissions } = useSuperAdminAccessControl();
  const canWrite = permissions.has("saas.notifications.write");

  const [bump, setBump] = useState(0);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [edit, setEdit] = useState<SuperAdminBroadcast | null>(null);

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_NOTIFICATIONS_EVENT, fn);
    return () => window.removeEventListener(SUPER_ADMIN_NOTIFICATIONS_EVENT, fn);
  }, []);

  const schools = useMemo(() => readSuperAdminSchools(), [bump]);
  const summary = useMemo(() => broadcastsSummary(), [bump]);
  const broadcasts = useMemo(() => readSuperAdminBroadcasts(), [bump]);

  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return broadcasts.filter((b) => {
      if (status !== "ALL" && b.status !== status) return false;
      if (!qq) return true;
      return (
        b.title.toLowerCase().includes(qq) ||
        b.message.toLowerCase().includes(qq) ||
        b.priority.toLowerCase().includes(qq)
      );
    });
  }, [broadcasts, q, status]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Broadcasts" value={String(summary.total)} hint="All messages" icon={<Bell className="h-5 w-5" />} />
        <StatCard label="Scheduled" value={String(summary.scheduled)} hint="Queued to send" icon={<CalendarClock className="h-5 w-5" />} />
        <StatCard label="Delivered (demo)" value={String(summary.delivered)} hint="Estimated deliveries" icon={<Send className="h-5 w-5" />} />
        <StatCard label="Opened (demo)" value={String(summary.opened)} hint="Estimated opens" icon={<CheckCircle2 className="h-5 w-5" />} />
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, message, priority…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="SENT">Sent</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <button
              type="button"
              disabled={!canWrite}
              onClick={() => setEdit(createBroadcastDraft())}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              title={canWrite ? undefined : "Needs saas.notifications.write"}
            >
              <Plus className="h-4 w-4" /> New broadcast
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Broadcast</th>
                <th className="px-4 py-3 font-semibold">Audience</th>
                <th className="px-4 py-3 font-semibold">Channels</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Metrics</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className="border-t border-slate-900/5">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{b.title || "(Untitled)"}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{b.message}</p>
                    <div className="mt-1">
                      <Pill tone={b.priority === "URGENT" ? "bad" : b.priority === "IMPORTANT" ? "warn" : "muted"}>
                        {b.priority}
                      </Pill>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {audienceLabel(b.audience, schools.length)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {b.channels.map((ch) => (
                        <ChannelChip key={ch} ch={ch} />
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={statusTone(b.status)}>{b.status}</Pill>
                    {b.status === "SCHEDULED" && b.scheduleAtISO ? (
                      <p className="mt-1 text-xs text-slate-500">
                        {b.scheduleAtISO.slice(0, 16).replace("T", " ")}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    <div>Delivered: {b.deliveredCount}</div>
                    <div>Opened: {b.openedCount}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEdit(b)}
                        className="rounded-lg border border-slate-900/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      {canWrite && b.status === "SCHEDULED" ? (
                        <button
                          type="button"
                          onClick={() => cancelBroadcast(b.id)}
                          className="rounded-lg border border-rose-500/20 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
                        >
                          Cancel
                        </button>
                      ) : null}
                      {canWrite && (b.status === "DRAFT" || b.status === "SCHEDULED") ? (
                        <button
                          type="button"
                          onClick={() => sendBroadcastNow(b.id)}
                          className="rounded-lg border border-emerald-500/20 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                        >
                          Send
                        </button>
                      ) : null}
                      {canWrite ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (!window.confirm(`Delete “${b.title || "broadcast"}”?`)) return;
                            deleteBroadcast(b.id);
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
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-600">
                    No broadcasts match filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        {!canWrite ? (
          <p className="mt-3 text-xs text-slate-600">
            Create/schedule/send requires <span className="font-mono">saas.notifications.write</span>.
          </p>
        ) : null}
      </div>

      {edit ? <Editor initial={edit} canWrite={canWrite} onClose={() => setEdit(null)} /> : null}
    </div>
  );
}

