"use client";

import { useEffect, useMemo, useState } from "react";
import { FileText, Plus, Search } from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import { formatINR } from "@/lib/demoData/parentPortal";
import {
  SUPER_ADMIN_BILLING_EVENT,
  createInvoiceForSchool,
  markInvoicePaid,
  readSaaSInvoices,
  readSaaSPlans,
  upsertSaaSInvoice,
  type InvoiceStatus,
  type SaaSInvoice,
} from "@/lib/demoData/superAdminBillingStore";
import { readSuperAdminSchools, SUPER_ADMIN_SCHOOLS_EVENT } from "@/lib/demoData/superAdminSchoolsStore";
import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";

type StatusFilter = "ALL" | InvoiceStatus;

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

function invTone(s: InvoiceStatus): "ok" | "warn" | "bad" | "muted" {
  if (s === "PAID") return "ok";
  if (s === "VOID" || s === "DRAFT") return "muted";
  if (s === "OVERDUE") return "bad";
  return "warn";
}

function IssueModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const schools = readSuperAdminSchools();
  const plans = readSaaSPlans();
  const { permissions } = useSuperAdminAccessControl();
  const canWrite = permissions.has("saas.billing.write");

  const [schoolId, setSchoolId] = useState(schools[0]?.id ?? "");
  const [planCode, setPlanCode] = useState(plans[0]?.code ?? "PRO");
  const [subtotal, setSubtotal] = useState("12000");
  const gst = plans.find((p) => p.code === planCode)?.gstPercent ?? 18;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" aria-label="Close" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl border border-slate-900/10 bg-white p-4 shadow-xl">
        <p className="text-sm font-semibold text-slate-900">Issue invoice</p>
        <p className="mt-1 text-xs text-slate-600">
          Demo: GST {gst}% from selected plan catalog.
        </p>
        <div className="mt-4 space-y-3 text-sm">
          <div>
            <label className="text-[11px] font-semibold text-slate-700">School</label>
            <select
              value={schoolId}
              onChange={(e) => setSchoolId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2"
            >
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.schoolName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Plan code</label>
            <select
              value={planCode}
              onChange={(e) => setPlanCode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.code}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Subtotal (INR, ex GST)</label>
            <input
              type="number"
              min={0}
              value={subtotal}
              onChange={(e) => setSubtotal(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2"
            />
          </div>
          <button
            type="button"
            disabled={!canWrite}
            onClick={() => {
              const n = Math.round(Number(subtotal));
              if (!Number.isFinite(n) || n < 0) return alert("Invalid amount.");
              const inv = createInvoiceForSchool(schoolId, planCode, n, gst);
              upsertSaaSInvoice(inv);
              onCreated();
              onClose();
            }}
            className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Issue
          </button>
        </div>
      </div>
    </div>
  );
}

export function SuperAdminBillingInvoicesWorkspace() {
  const { permissions } = useSuperAdminAccessControl();
  const canWrite = permissions.has("saas.billing.write");
  const [bump, setBump] = useState(0);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [showIssue, setShowIssue] = useState(false);

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_BILLING_EVENT, fn);
    window.addEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
    return () => {
      window.removeEventListener(SUPER_ADMIN_BILLING_EVENT, fn);
      window.removeEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
    };
  }, []);

  const invoices = useMemo(() => readSaaSInvoices(), [bump]);
  const totals = useMemo(() => {
    const paid = invoices.filter((i) => i.status === "PAID").reduce((s, i) => s + i.totalINR, 0);
    const open = invoices
      .filter((i) => i.status === "ISSUED" || i.status === "OVERDUE")
      .reduce((s, i) => s + i.totalINR, 0);
    return { paid, open, count: invoices.length };
  }, [invoices]);

  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return invoices.filter((i) => {
      if (status !== "ALL" && i.status !== status) return false;
      if (!qq) return true;
      return (
        i.schoolName.toLowerCase().includes(qq) ||
        i.id.toLowerCase().includes(qq) ||
        i.planCode.toLowerCase().includes(qq)
      );
    });
  }, [invoices, q, status]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Invoices" value={String(totals.count)} hint="Across tenants" icon={<FileText className="h-5 w-5" />} />
        <StatCard
          label="Collected (demo)"
          value={formatINR(totals.paid)}
          hint="Marked PAID"
          icon={<FileText className="h-5 w-5" />}
        />
        <StatCard
          label="Outstanding"
          value={formatINR(totals.open)}
          hint="Issued / overdue"
          icon={<FileText className="h-5 w-5" />}
        />
        <div className="flex items-center justify-end">
          <button
            type="button"
            disabled={!canWrite}
            onClick={() => setShowIssue(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Issue invoice
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search school, invoice id, plan…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
          >
            <option value="ALL">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="ISSUED">Issued</option>
            <option value="PAID">Paid</option>
            <option value="OVERDUE">Overdue</option>
            <option value="VOID">Void</option>
          </select>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Invoice</th>
                <th className="px-4 py-3 font-semibold">School</th>
                <th className="px-4 py-3 font-semibold">Period</th>
                <th className="px-4 py-3 font-semibold">Subtotal</th>
                <th className="px-4 py-3 font-semibold">GST</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((inv: SaaSInvoice) => (
                <tr key={inv.id} className="border-t border-slate-900/5">
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">{inv.id.slice(0, 12)}…</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{inv.schoolName}</p>
                    <p className="text-xs text-slate-500">GSTIN {inv.gstin}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{inv.periodLabel}</td>
                  <td className="px-4 py-3">{formatINR(inv.subtotalINR)}</td>
                  <td className="px-4 py-3">{formatINR(inv.gstINR)}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{formatINR(inv.totalINR)}</td>
                  <td className="px-4 py-3">
                    <Pill tone={invTone(inv.status)}>{inv.status}</Pill>
                  </td>
                  <td className="px-4 py-3">
                    {canWrite && inv.status === "ISSUED" ? (
                      <button
                        type="button"
                        onClick={() => markInvoicePaid(inv.id)}
                        className="rounded-lg border border-emerald-500/25 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-900"
                      >
                        Mark paid
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr className="border-t border-slate-900/5">
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-600">
                    No invoices match filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {!canWrite ? (
          <p className="mt-3 text-xs text-slate-600">
            Issue/mark-paid requires <span className="font-mono">saas.billing.write</span>.
          </p>
        ) : null}
      </div>

      {showIssue ? (
        <IssueModal
          onClose={() => setShowIssue(false)}
          onCreated={() => setBump((x) => x + 1)}
        />
      ) : null}
    </div>
  );
}
