"use client";

import { useEffect, useMemo, useState } from "react";
import { Laptop, MonitorSmartphone, ShieldAlert, Users } from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import {
  readSessions,
  revokeAllSessionsForSchool,
  revokeSession,
  sessionsSummary,
  SUPER_ADMIN_SECURITY_EVENT,
} from "@/lib/demoData/superAdminSecurityStore";
import { readSuperAdminSchools, SUPER_ADMIN_SCHOOLS_EVENT } from "@/lib/demoData/superAdminSchoolsStore";
import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";

type SessionFilter = "ALL" | "ACTIVE" | "REVOKED";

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

export function SuperAdminSecuritySessionsWorkspace() {
  const { permissions } = useSuperAdminAccessControl();
  const canWrite = permissions.has("saas.security.write");
  const [bump, setBump] = useState(0);
  const [schoolFilter, setSchoolFilter] = useState<string>("ALL");
  const [sessionState, setSessionState] = useState<SessionFilter>("ACTIVE");
  const [q, setQ] = useState("");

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
  const sessions = useMemo(() => readSessions(), [bump]);
  const summary = useMemo(() => sessionsSummary(), [bump]);

  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return sessions.filter((s) => {
      if (schoolFilter !== "ALL" && s.schoolId !== schoolFilter) return false;
      if (sessionState === "ACTIVE" && s.revokedAtISO) return false;
      if (sessionState === "REVOKED" && !s.revokedAtISO) return false;
      if (!qq) return true;
      return (
        s.userEmail.toLowerCase().includes(qq) ||
        s.schoolName.toLowerCase().includes(qq) ||
        s.deviceLabel.toLowerCase().includes(qq) ||
        s.ip.includes(qq)
      );
    });
  }, [sessions, schoolFilter, sessionState, q]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active sessions"
          value={String(summary.active)}
          hint="Not revoked in demo store"
          icon={<MonitorSmartphone className="h-5 w-5" />}
        />
        <StatCard
          label="MFA not verified"
          value={String(summary.mfaPending)}
          hint="Active rows only"
          icon={<ShieldAlert className="h-5 w-5" />}
        />
        <StatCard
          label="Tenants with actives"
          value={String(summary.schools)}
          hint="Distinct school IDs"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Revoke tools"
          value={canWrite ? "Enabled" : "View only"}
          hint="Per session or whole tenant"
          icon={<Laptop className="h-5 w-5" />}
        />
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-wrap gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search email, school, device, IP…"
              className="min-w-[200px] flex-1 rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm outline-none"
            />
            <select
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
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
              value={sessionState}
              onChange={(e) => setSessionState(e.target.value as SessionFilter)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All</option>
              <option value="ACTIVE">Active</option>
              <option value="REVOKED">Revoked</option>
            </select>
          </div>
          {canWrite && schoolFilter !== "ALL" ? (
            <button
              type="button"
              onClick={() => revokeAllSessionsForSchool(schoolFilter)}
              className="rounded-xl border border-rose-500/30 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-900"
            >
              Revoke all for school
            </button>
          ) : null}
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Last active</th>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">School</th>
                <th className="px-4 py-3 font-semibold">Device</th>
                <th className="px-4 py-3 font-semibold">MFA</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className="border-t border-slate-900/5">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                    {s.lastActiveAtISO.slice(0, 16).replace("T", " ")}
                    <span className="block text-[10px] text-slate-400">since {s.startedAtISO.slice(0, 10)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs text-slate-800">{s.userEmail}</p>
                    <p className="text-[10px] text-slate-500">{s.userId}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{s.schoolName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {s.deviceLabel}
                    <span className="block font-mono text-[10px] text-slate-500">{s.ip}</span>
                  </td>
                  <td className="px-4 py-3">
                    {s.mfaVerified ? <Pill tone="ok">Verified</Pill> : <Pill tone="warn">Pending</Pill>}
                  </td>
                  <td className="px-4 py-3">
                    {s.revokedAtISO ? (
                      <Pill tone="bad">Revoked</Pill>
                    ) : (
                      <Pill tone="ok">Active</Pill>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canWrite && !s.revokedAtISO ? (
                      <button
                        type="button"
                        onClick={() => revokeSession(s.id)}
                        className="rounded-lg border border-slate-900/10 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-800"
                      >
                        Revoke
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr className="border-t border-slate-900/5">
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-600">
                    No sessions match filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {!canWrite ? (
          <p className="mt-3 text-xs text-slate-600">
            Revocation requires <span className="font-mono">saas.security.write</span>.
          </p>
        ) : (
          <p className="mt-3 text-xs text-slate-600">
            Revoking a session appends a row to Audit logs (demo). Use a specific school filter to bulk-revoke.
          </p>
        )}
      </div>
    </div>
  );
}
