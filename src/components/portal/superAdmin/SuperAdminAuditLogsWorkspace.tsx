"use client";

import { useEffect, useMemo, useState } from "react";
import { ClipboardList, Download, Search, Timer } from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import {
  auditLogSummary,
  readAuditLog,
  SUPER_ADMIN_SECURITY_EVENT,
  type AuditActorKind,
  type AuditLogEntry,
} from "@/lib/demoData/superAdminSecurityStore";
import { readSuperAdminSchools, SUPER_ADMIN_SCHOOLS_EVENT } from "@/lib/demoData/superAdminSchoolsStore";
import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";

function Pill({ children, tone }: { children: string; tone: "ok" | "warn" | "bad" | "muted" }) {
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

function actorTone(k: AuditActorKind): "ok" | "warn" | "bad" | "muted" {
  if (k === "SUPER_ADMIN") return "ok";
  if (k === "SYSTEM") return "muted";
  if (k === "API") return "warn";
  return "muted";
}

function exportAuditJson(rows: AuditLogEntry[]): void {
  const blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `audit-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function SuperAdminAuditLogsWorkspace() {
  const { permissions } = useSuperAdminAccessControl();
  const canWrite = permissions.has("saas.security.write");
  const [bump, setBump] = useState(0);
  const [q, setQ] = useState("");
  const [schoolFilter, setSchoolFilter] = useState<string>("ALL");
  const [actor, setActor] = useState<"ALL" | AuditActorKind>("ALL");

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_SECURITY_EVENT, fn);
    window.addEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
    return () => {
      window.removeEventListener(SUPER_ADMIN_SECURITY_EVENT, fn);
      window.removeEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
    };
  }, []);

  const schools = useMemo(() => readSuperAdminSchools(), [bump]);
  const entries = useMemo(() => readAuditLog(), [bump]);
  const summary = useMemo(() => auditLogSummary(), [bump]);

  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return entries.filter((e) => {
      if (actor !== "ALL" && e.actorKind !== actor) return false;
      if (schoolFilter === "PLATFORM" && e.schoolId !== null) return false;
      if (schoolFilter !== "ALL" && schoolFilter !== "PLATFORM" && e.schoolId !== schoolFilter) return false;
      if (!qq) return true;
      return (
        e.action.toLowerCase().includes(qq) ||
        e.actorEmail.toLowerCase().includes(qq) ||
        (e.schoolName?.toLowerCase().includes(qq) ?? false) ||
        e.entityType.toLowerCase().includes(qq) ||
        e.detail.toLowerCase().includes(qq) ||
        (e.entityId?.toLowerCase().includes(qq) ?? false)
      );
    });
  }, [entries, q, schoolFilter, actor]);

  const actorBreakdown = useMemo(() => {
    const parts = Object.entries(summary.byActor).map(([k, v]) => `${k}: ${v}`);
    return parts.length ? parts.join(" · ") : "—";
  }, [summary.byActor]);
  const actorKindCount = Object.keys(summary.byActor).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total entries"
          value={String(summary.total)}
          hint="Demo trail in localStorage"
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          label="Last 24 hours"
          value={String(summary.last24h)}
          hint="By event timestamp"
          icon={<Timer className="h-5 w-5" />}
        />
        <StatCard
          label="Actor kinds (sample)"
          value={actorKindCount ? String(actorKindCount) : "0"}
          hint={actorBreakdown.length > 90 ? `${actorBreakdown.slice(0, 90)}…` : actorBreakdown}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          label="Export"
          value={canWrite ? "Ready" : "Locked"}
          hint="JSON snapshot of filtered rows"
          icon={<Download className="h-5 w-5" />}
        />
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search action, actor, school, entity…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All scopes</option>
              <option value="PLATFORM">Platform only</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.schoolName}
                </option>
              ))}
            </select>
            <select
              value={actor}
              onChange={(e) => setActor(e.target.value as typeof actor)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All actors</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="SCHOOL_ADMIN">School Admin</option>
              <option value="SYSTEM">System</option>
              <option value="API">API</option>
            </select>
            {canWrite ? (
              <button
                type="button"
                onClick={() => exportAuditJson(rows)}
                className="rounded-xl border border-slate-900/10 bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
              >
                Export JSON
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">When</th>
                <th className="px-4 py-3 font-semibold">Actor</th>
                <th className="px-4 py-3 font-semibold">School</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Entity</th>
                <th className="px-4 py-3 font-semibold">Detail</th>
                <th className="px-4 py-3 font-semibold">IP</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className="border-t border-slate-900/5">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                    {e.atISO.slice(0, 16).replace("T", " ")}
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={actorTone(e.actorKind)}>{e.actorKind}</Pill>
                    <p className="mt-1 font-mono text-[11px] text-slate-600">{e.actorEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {e.schoolName ?? <span className="text-slate-400">—</span>}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{e.action}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {e.entityType}
                    {e.entityId ? <span className="block font-mono text-[10px] text-slate-500">{e.entityId}</span> : null}
                  </td>
                  <td className="max-w-[220px] px-4 py-3 text-xs text-slate-600">{e.detail}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">{e.ip}</td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr className="border-t border-slate-900/5">
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-600">
                    No audit entries match filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {!canWrite ? (
          <p className="mt-3 text-xs text-slate-600">
            Export requires <span className="font-mono">saas.security.write</span>.
          </p>
        ) : null}
      </div>
    </div>
  );
}
