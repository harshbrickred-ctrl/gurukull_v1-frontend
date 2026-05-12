"use client";

import { useEffect, useMemo, useState } from "react";
import { CircleAlert, CheckCircle2, CreditCard, Search, Clock } from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import { formatINR } from "@/lib/demoData/parentPortal";
import {
  SUPER_ADMIN_BILLING_EVENT,
  billingSummary,
  markPaymentStatus,
  readSaaSPayments,
  type PaymentStatus,
} from "@/lib/demoData/superAdminBillingStore";
import { readSuperAdminSchools, SUPER_ADMIN_SCHOOLS_EVENT } from "@/lib/demoData/superAdminSchoolsStore";
import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";

type StatusFilter = "ALL" | PaymentStatus;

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

function paymentTone(s: PaymentStatus): "ok" | "warn" | "bad" {
  if (s === "SUCCEEDED") return "ok";
  if (s === "FAILED") return "bad";
  return "warn";
}

export function SuperAdminBillingPaymentsWorkspace() {
  const { permissions } = useSuperAdminAccessControl();
  const canWrite = permissions.has("saas.billing.write");
  const [bump, setBump] = useState(0);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [schoolFilter, setSchoolFilter] = useState<string>("ALL");

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_BILLING_EVENT, fn);
    window.addEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
    return () => {
      window.removeEventListener(SUPER_ADMIN_BILLING_EVENT, fn);
      window.removeEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
    };
  }, []);

  const payments = useMemo(() => readSaaSPayments(), [bump]);
  const schools = useMemo(() => readSuperAdminSchools(), [bump]);
  const summary = useMemo(() => billingSummary(), [bump]);

  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return payments.filter((p) => {
      if (status !== "ALL" && p.status !== status) return false;
      if (schoolFilter !== "ALL" && p.schoolId !== schoolFilter) return false;
      if (!qq) return true;
      return (
        p.schoolName.toLowerCase().includes(qq) ||
        p.gatewayRef.toLowerCase().includes(qq) ||
        p.planCode.toLowerCase().includes(qq)
      );
    });
  }, [payments, q, schoolFilter, status]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="MRR estimate"
          value={formatINR(summary.mrrEstimateINR)}
          hint="From tenant plan codes"
          icon={<CreditCard className="h-5 w-5" />}
        />
        <StatCard
          label="Pending capture"
          value={formatINR(summary.pendingINR)}
          hint="Sum of pending txns"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label="Failed (30d demo)"
          value={String(summary.failedCount)}
          hint="Needs retry / support"
          icon={<CircleAlert className="h-5 w-5" />}
        />
        <StatCard
          label="Open invoices"
          value={String(summary.overdueInvoices)}
          hint="Issued + follow-up"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search school, ref, plan…"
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
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All statuses</option>
              <option value="SUCCEEDED">Succeeded</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">When</th>
                <th className="px-4 py-3 font-semibold">School</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Method</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Gateway</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-t border-slate-900/5">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                    {p.atISO.slice(0, 16).replace("T", " ")}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{p.schoolName}</p>
                    <p className="text-xs text-slate-500">
                      Plan {p.planCode} {p.invoiceId ? `· ${p.invoiceId}` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{formatINR(p.amountINR)}</td>
                  <td className="px-4 py-3 text-slate-700">{p.method}</td>
                  <td className="px-4 py-3">
                    <Pill tone={paymentTone(p.status)}>{p.status}</Pill>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.gatewayRef}</td>
                  <td className="px-4 py-3">
                    {canWrite && p.status === "PENDING" ? (
                      <div className="flex flex-wrap justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => markPaymentStatus(p.id, "SUCCEEDED")}
                          className="rounded-lg border border-emerald-500/25 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-900"
                        >
                          Settle
                        </button>
                        <button
                          type="button"
                          onClick={() => markPaymentStatus(p.id, "FAILED")}
                          className="rounded-lg border border-rose-500/25 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-900"
                        >
                          Fail
                        </button>
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr className="border-t border-slate-900/5">
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-600">
                    No payments match filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {!canWrite ? (
          <p className="mt-3 text-xs text-slate-600">
            Settlement actions require <span className="font-mono">saas.billing.write</span>.
          </p>
        ) : null}
      </div>
    </div>
  );
}
