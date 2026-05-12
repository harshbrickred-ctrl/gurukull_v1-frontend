"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, KeyRound, MapPin, Search, Shield } from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import {
  loginActivitySummary,
  readLoginEvents,
  setLoginEventSuspicious,
  SUPER_ADMIN_SECURITY_EVENT,
  type LoginOutcome,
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

function outcomeTone(o: LoginOutcome): "ok" | "warn" | "bad" {
  if (o === "SUCCESS") return "ok";
  if (o === "FAILURE") return "warn";
  return "bad";
}

export function SuperAdminLoginActivityWorkspace() {
  const { permissions } = useSuperAdminAccessControl();
  const canWrite = permissions.has("saas.security.write");
  const [bump, setBump] = useState(0);
  const [q, setQ] = useState("");
  const [schoolFilter, setSchoolFilter] = useState<string>("ALL");
  const [outcome, setOutcome] = useState<"ALL" | LoginOutcome>("ALL");
  const [suspiciousOnly, setSuspiciousOnly] = useState(false);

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
  const events = useMemo(() => readLoginEvents(), [bump]);
  const summary = useMemo(() => loginActivitySummary(), [bump]);

  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return events.filter((e) => {
      if (schoolFilter !== "ALL" && e.schoolId !== schoolFilter) return false;
      if (outcome !== "ALL" && e.outcome !== outcome) return false;
      if (suspiciousOnly && !e.suspicious) return false;
      if (!qq) return true;
      return (
        e.schoolName.toLowerCase().includes(qq) ||
        e.email.toLowerCase().includes(qq) ||
        e.ip.includes(qq) ||
        e.device.toLowerCase().includes(qq) ||
        e.city.toLowerCase().includes(qq)
      );
    });
  }, [events, q, schoolFilter, outcome, suspiciousOnly]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Logins (24h)"
          value={String(summary.total24h)}
          hint="Demo clock from stored events"
          icon={<KeyRound className="h-5 w-5" />}
        />
        <StatCard
          label="Failures / lockouts (24h)"
          value={String(summary.failures24h)}
          hint="Brute-force watchlist"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
        <StatCard
          label="Flagged suspicious"
          value={String(summary.suspicious)}
          hint="Across visible history"
          icon={<Shield className="h-5 w-5" />}
        />
        <StatCard
          label="Unique IPs (sample)"
          value={String(summary.uniqueIps)}
          hint="Recent 50 events"
          icon={<MapPin className="h-5 w-5" />}
        />
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search school, email, IP, device…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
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
              value={outcome}
              onChange={(e) => setOutcome(e.target.value as typeof outcome)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All outcomes</option>
              <option value="SUCCESS">Success</option>
              <option value="FAILURE">Failure</option>
              <option value="LOCKOUT">Lockout</option>
            </select>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={suspiciousOnly}
                onChange={(e) => setSuspiciousOnly(e.target.checked)}
                className="rounded border-slate-300"
              />
              Suspicious only
            </label>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">When</th>
                <th className="px-4 py-3 font-semibold">School</th>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Outcome</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Device</th>
                <th className="px-4 py-3 font-semibold">Risk</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className="border-t border-slate-900/5">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                    {e.atISO.slice(0, 16).replace("T", " ")}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{e.schoolName}</p>
                    <p className="text-xs text-slate-500">{e.roleLabel}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs text-slate-800">{e.email}</p>
                    <p className="text-xs text-slate-500">{e.ip}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={outcomeTone(e.outcome)}>{e.outcome}</Pill>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {e.city}, {e.country}
                  </td>
                  <td className="max-w-[140px] truncate px-4 py-3 text-xs text-slate-600">{e.device}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-xs font-semibold text-slate-800">{e.riskScore}</span>
                      {e.suspicious ? <Pill tone="warn">Suspicious</Pill> : <Pill tone="muted">Clear</Pill>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canWrite ? (
                      <button
                        type="button"
                        onClick={() => setLoginEventSuspicious(e.id, !e.suspicious)}
                        className="rounded-lg border border-slate-900/10 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-800"
                      >
                        {e.suspicious ? "Clear flag" : "Flag"}
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr className="border-t border-slate-900/5">
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-600">
                    No login events match filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {!canWrite ? (
          <p className="mt-3 text-xs text-slate-600">
            Flagging events requires <span className="font-mono">saas.security.write</span>.
          </p>
        ) : null}
      </div>
    </div>
  );
}
