"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, Building2, CircleAlert, HandCoins, Users } from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import {
  SUPER_ADMIN_SCHOOLS_EVENT,
  readSuperAdminSchools,
  schoolsSummary,
} from "@/lib/demoData/superAdminSchoolsStore";

function planMRRINR(plan: string): number {
  switch (plan) {
    case "BASIC":
      return 3999;
    case "PRO":
      return 8999;
    case "ENTERPRISE":
      return 24999;
    case "TRIAL":
    default:
      return 0;
  }
}

function formatINR(n: number): string {
  return n.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
}

export function SuperAdminDashboardWorkspace() {
  const [bump, setBump] = useState(0);
  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
    return () => window.removeEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
  }, []);

  const summary = useMemo(() => schoolsSummary(), [bump]);
  const schools = useMemo(() => readSuperAdminSchools(), [bump]);

  const mrr = useMemo(() => {
    return schools
      .filter((s) => s.status === "ACTIVE")
      .reduce((sum, s) => sum + planMRRINR(s.planCode), 0);
  }, [schools]);

  const planSplit = useMemo(() => {
    const out = { TRIAL: 0, BASIC: 0, PRO: 0, ENTERPRISE: 0 } as Record<string, number>;
    for (const s of schools) out[s.planCode] = (out[s.planCode] ?? 0) + 1;
    return out;
  }, [schools]);

  const maxSplit = Math.max(1, ...Object.values(planSplit));

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Schools"
          value={String(summary.total)}
          hint="All tenants onboarded"
          icon={<Building2 className="h-5 w-5" />}
        />
        <StatCard
          label="Active users"
          value={String(summary.users)}
          hint="Across active + inactive tenants (demo)"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="MRR (demo)"
          value={formatINR(mrr)}
          hint="Plan-based estimate (active only)"
          icon={<HandCoins className="h-5 w-5" />}
        />
        <StatCard
          label="Expiring (7d)"
          value={String(summary.expiring7d)}
          hint="Needs renewal / follow-up"
          icon={<CircleAlert className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm xl:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-800">Plan distribution</p>
              <p className="mt-1 text-xs text-slate-600">
                Quick look at how your SaaS is monetizing (demo).
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
              <Activity className="h-4 w-4" /> Live (local)
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {(["TRIAL", "BASIC", "PRO", "ENTERPRISE"] as const).map((k) => (
              <div key={k} className="flex items-center gap-3">
                <div className="w-20 text-xs font-semibold text-slate-700">{k}</div>
                <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-slate-900/10">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-cyan-500 to-violet-600"
                    style={{ width: `${(100 * (planSplit[k] ?? 0)) / maxSplit}%` }}
                  />
                </div>
                <div className="w-10 text-right text-xs font-semibold text-slate-800">
                  {planSplit[k] ?? 0}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-800">Platform health (demo)</p>
          <p className="mt-1 text-xs text-slate-600">
            In production, this would include uptime, queues, DB load, and alerts.
          </p>
          <div className="mt-4 space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-slate-900/10 bg-white px-3 py-2">
              <span className="font-semibold text-slate-700">API latency</span>
              <span className="font-semibold text-emerald-700">p95 180ms</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-900/10 bg-white px-3 py-2">
              <span className="font-semibold text-slate-700">Error rate</span>
              <span className="font-semibold text-emerald-700">0.3%</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-900/10 bg-white px-3 py-2">
              <span className="font-semibold text-slate-700">Background jobs</span>
              <span className="font-semibold text-amber-700">2 retries</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

