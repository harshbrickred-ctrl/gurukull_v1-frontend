"use client";

import { useEffect, useMemo, useState } from "react";
import { HandCoins, Plus, Search, ToggleLeft, ToggleRight } from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import { formatINR } from "@/lib/demoData/parentPortal";
import {
  SUPER_ADMIN_BILLING_EVENT,
  createSaaSPlanDraft,
  readSaaSPlans,
  upsertSaaSPlan,
  type BillingInterval,
  type SaaSPlan,
} from "@/lib/demoData/superAdminBillingStore";
import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";

function Modal({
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
      <button type="button" className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" aria-label="Close" onClick={onClose} />
      <div className="relative max-h-[calc(100vh-6rem)] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-900/10 bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-900/10 bg-slate-50 px-4 py-3">
          <p className="text-sm font-semibold text-slate-900">{title}</p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-900/10 bg-white px-2.5 py-1 text-xs font-semibold"
          >
            Close
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

export function SuperAdminBillingPlansWorkspace() {
  const { permissions } = useSuperAdminAccessControl();
  const canWrite = permissions.has("saas.billing.write");

  const [bump, setBump] = useState(0);
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<SaaSPlan | null>(null);

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_BILLING_EVENT, fn);
    return () => window.removeEventListener(SUPER_ADMIN_BILLING_EVENT, fn);
  }, []);

  const plans = useMemo(() => readSaaSPlans(), [bump]);
  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return plans.filter(
      (p) =>
        !qq ||
        p.name.toLowerCase().includes(qq) ||
        p.code.toLowerCase().includes(qq) ||
        p.description.toLowerCase().includes(qq),
    );
  }, [plans, q]);

  const activeCount = plans.filter((p) => p.active).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Plans" value={String(plans.length)} hint="Pricing catalog" icon={<HandCoins className="h-5 w-5" />} />
        <StatCard label="Active" value={String(activeCount)} hint="Offered to new deals" icon={<ToggleRight className="h-5 w-5" />} />
        <StatCard
          label="GST default"
          value="18%"
          hint="Applied to line items (demo)"
          icon={<HandCoins className="h-5 w-5" />}
        />
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search plans…"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </div>
          <button
            type="button"
            disabled={!canWrite}
            onClick={() => setEdit(createSaaSPlanDraft())}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            title={canWrite ? undefined : "Needs saas.billing.write"}
          >
            <Plus className="h-4 w-4" /> New plan
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {rows.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-slate-900/10 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{p.name}</p>
                  <p className="text-xs font-mono text-slate-500">{p.code}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    p.active ? "bg-emerald-500/12 text-emerald-800" : "bg-slate-500/12 text-slate-700"
                  }`}
                >
                  {p.active ? "Active" : "Inactive"}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{p.description}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-700">
                <div className="rounded-lg bg-slate-50 px-2 py-1.5">
                  <dt className="font-semibold text-slate-500">Interval</dt>
                  <dd>{p.interval}</dd>
                </div>
                <div className="rounded-lg bg-slate-50 px-2 py-1.5">
                  <dt className="font-semibold text-slate-500">Base</dt>
                  <dd>{formatINR(p.basePriceINR)}</dd>
                </div>
                <div className="rounded-lg bg-slate-50 px-2 py-1.5">
                  <dt className="font-semibold text-slate-500">Per student</dt>
                  <dd>{formatINR(p.perStudentINR)}</dd>
                </div>
                <div className="rounded-lg bg-slate-50 px-2 py-1.5">
                  <dt className="font-semibold text-slate-500">Trial</dt>
                  <dd>{p.trialDays}d</dd>
                </div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setEdit(p)}
                  className="rounded-lg border border-slate-900/10 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Edit
                </button>
                {canWrite ? (
                  <button
                    type="button"
                    onClick={() => upsertSaaSPlan({ ...p, active: !p.active })}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-900/10 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    {p.active ? <ToggleLeft className="h-3.5 w-3.5" /> : <ToggleRight className="h-3.5 w-3.5" />}
                    {p.active ? "Deactivate" : "Activate"}
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        {!canWrite ? (
          <p className="mt-3 text-xs text-slate-600">
            View-only: enable <span className="font-mono">saas.billing.write</span> on your operator role to mutate plans.
          </p>
        ) : null}
      </div>

      {edit ? (
        <PlanFormModal
          initial={edit}
          onClose={() => setEdit(null)}
          onSave={(next) => {
            if (!canWrite) return;
            if (!next.name.trim()) return alert("Plan name required.");
            upsertSaaSPlan(next);
            setEdit(null);
          }}
          canWrite={canWrite}
        />
      ) : null}
    </div>
  );
}

function PlanFormModal({
  initial,
  onClose,
  onSave,
  canWrite,
}: {
  initial: SaaSPlan;
  onClose: () => void;
  onSave: (p: SaaSPlan) => void;
  canWrite: boolean;
}) {
  const [d, setD] = useState<SaaSPlan>(initial);

  return (
    <Modal title={d.code === "CUSTOM" || !initial.name ? "New plan" : "Edit plan"} onClose={onClose}>
      <div className="space-y-3 text-sm">
        <div>
          <label className="text-[11px] font-semibold text-slate-700">Name</label>
          <input
            value={d.name}
            onChange={(e) => setD((x) => ({ ...x, name: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2"
            disabled={!canWrite}
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-700">Code</label>
          <input
            value={d.code}
            onChange={(e) => setD((x) => ({ ...x, code: e.target.value.toUpperCase() }))}
            className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2 font-mono text-xs"
            disabled={!canWrite}
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-700">Description</label>
          <textarea
            value={d.description}
            onChange={(e) => setD((x) => ({ ...x, description: e.target.value }))}
            rows={2}
            className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2"
            disabled={!canWrite}
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Interval</label>
            <select
              value={d.interval}
              onChange={(e) => setD((x) => ({ ...x, interval: e.target.value as BillingInterval }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2"
              disabled={!canWrite}
            >
              <option value="MONTHLY">Monthly</option>
              <option value="YEARLY">Yearly</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">GST %</label>
            <input
              type="number"
              min={0}
              max={28}
              step={0.5}
              value={d.gstPercent}
              onChange={(e) => setD((x) => ({ ...x, gstPercent: Number(e.target.value) }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2"
              disabled={!canWrite}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Base (INR)</label>
            <input
              type="number"
              min={0}
              value={d.basePriceINR}
              onChange={(e) => setD((x) => ({ ...x, basePriceINR: Number(e.target.value) }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2"
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Per student (INR)</label>
            <input
              type="number"
              min={0}
              value={d.perStudentINR}
              onChange={(e) => setD((x) => ({ ...x, perStudentINR: Number(e.target.value) }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2"
              disabled={!canWrite}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Trial days</label>
            <input
              type="number"
              min={0}
              value={d.trialDays}
              onChange={(e) => setD((x) => ({ ...x, trialDays: Math.round(Number(e.target.value)) }))}
              className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2"
              disabled={!canWrite}
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700">Student cap</label>
            <input
              type="number"
              min={0}
              placeholder="Unlimited → empty"
              value={d.studentCap ?? ""}
              onChange={(e) =>
                setD((x) => ({
                  ...x,
                  studentCap: e.target.value === "" ? null : Math.round(Number(e.target.value)),
                }))
              }
              className="mt-1 w-full rounded-xl border border-slate-900/10 px-3 py-2"
              disabled={!canWrite}
            />
          </div>
        </div>
        <button
          type="button"
          disabled={!canWrite}
          onClick={() => onSave(d)}
          className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          Save plan
        </button>
      </div>
    </Modal>
  );
}
