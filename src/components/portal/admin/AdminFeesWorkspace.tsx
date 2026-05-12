"use client";

import { BarChart3, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { readAdminStudents } from "@/lib/demoData/adminStudentsStore";
import { readAdminTeachers } from "@/lib/demoData/adminTeachersStore";
import {
  demoStaff,
  expectedMonthlyFeeForStudent,
  financeSummaryForMonth,
  formatMoney,
  lastNMonthKeys,
  markFeePaid,
  markPayrollPaid,
  monthKeyTodayLocal,
  readAdminFeePayments,
  readAdminPayrollRows,
} from "@/lib/demoData/adminFinanceStore";

function StatCard({
  label,
  value,
  sub,
  tone = "slate",
}: {
  label: string;
  value: string;
  sub: string;
  tone?: "slate" | "emerald" | "rose" | "amber" | "cyan";
}) {
  const toneMap: Record<typeof tone, string> = {
    slate: "from-slate-500/10 via-white to-slate-500/5",
    emerald: "from-emerald-500/12 via-white to-emerald-500/5",
    rose: "from-rose-500/12 via-white to-rose-500/5",
    amber: "from-amber-500/12 via-white to-amber-500/5",
    cyan: "from-cyan-500/12 via-white to-violet-500/10",
  };
  return (
    <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{value}</p>
      <div className={`mt-2 rounded-xl bg-gradient-to-r ${toneMap[tone]} px-3 py-2`}>
        <p className="text-xs text-slate-700">{sub}</p>
      </div>
    </div>
  );
}

function ProgressBar({ value, max, tone }: { value: number; max: number; tone: "emerald" | "rose" | "amber" | "cyan" }) {
  const pct = max <= 0 ? 0 : Math.max(0, Math.min(1, value / max));
  const toneMap: Record<typeof tone, string> = {
    emerald: "bg-emerald-600",
    rose: "bg-rose-600",
    amber: "bg-amber-600",
    cyan: "bg-cyan-600",
  };
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900/5">
      <div className={`h-full ${toneMap[tone]}`} style={{ width: `${pct * 100}%` }} />
    </div>
  );
}

export function AdminFeesWorkspace() {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-students-update", bump);
    window.addEventListener("gurukull-admin-teachers-update", bump);
    window.addEventListener("gurukull-admin-finance-update", bump);
    setReady(true);
    return () => {
      window.removeEventListener("gurukull-admin-students-update", bump);
      window.removeEventListener("gurukull-admin-teachers-update", bump);
      window.removeEventListener("gurukull-admin-finance-update", bump);
    };
  }, []);

  const monthOptions = useMemo(() => lastNMonthKeys(6), []);
  const [monthKey, setMonthKey] = useState(monthKeyTodayLocal());

  const students = useMemo(() => (ready ? readAdminStudents() : []), [ready, tick]);
  const teachers = useMemo(() => (ready ? readAdminTeachers() : []), [ready, tick]);
  const payments = useMemo(() => (ready ? readAdminFeePayments() : []), [ready, tick]);
  const payroll = useMemo(() => (ready ? readAdminPayrollRows() : []), [ready, tick]);

  const summary = useMemo(() => (ready ? financeSummaryForMonth(monthKey) : null), [ready, monthKey, tick]);

  const collectionsByMethod = useMemo(() => {
    const rows = payments.filter((p) => p.monthKey === monthKey);
    const map = new Map<string, number>();
    for (const r of rows) map.set(r.method, (map.get(r.method) ?? 0) + r.amountINR);
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [payments, monthKey]);

  const classBreakdown = useMemo(() => {
    const active = students.filter((s) => s.status === "ACTIVE");
    const map = new Map<string, { expected: number; collected: number; count: number }>();
    for (const s of active) {
      const k = `${s.classLabel} · ${s.sectionLabel}`;
      const expected = expectedMonthlyFeeForStudent(s);
      const collected = payments.some((p) => p.monthKey === monthKey && p.studentId === s.id) ? expected : 0;
      const cur = map.get(k) ?? { expected: 0, collected: 0, count: 0 };
      cur.expected += expected;
      cur.collected += collected;
      cur.count += 1;
      map.set(k, cur);
    }
    return Array.from(map.entries())
      .map(([label, v]) => ({ label, ...v, pending: Math.max(0, v.expected - v.collected) }))
      .sort((a, b) => b.pending - a.pending);
  }, [students, payments, monthKey]);

  const payrollSplit = useMemo(() => {
    const rows = payroll.filter((r) => r.monthKey === monthKey);
    const teacherDue = rows.filter((r) => r.kind === "TEACHER").reduce((s, r) => s + r.amountINR, 0);
    const staffDue = rows.filter((r) => r.kind === "STAFF").reduce((s, r) => s + r.amountINR, 0);
    const teacherPaid = rows.filter((r) => r.kind === "TEACHER" && r.paid).reduce((s, r) => s + r.amountINR, 0);
    const staffPaid = rows.filter((r) => r.kind === "STAFF" && r.paid).reduce((s, r) => s + r.amountINR, 0);
    return {
      teacherDue,
      staffDue,
      teacherPaid,
      staffPaid,
      teacherPending: Math.max(0, teacherDue - teacherPaid),
      staffPending: Math.max(0, staffDue - staffPaid),
    };
  }, [payroll, monthKey]);

  const [q, setQ] = useState("");
  const unpaidStudents = useMemo(() => {
    const query = q.trim().toLowerCase();
    const active = students.filter((s) => s.status === "ACTIVE");
    return active
      .filter((s) => !payments.some((p) => p.monthKey === monthKey && p.studentId === s.id))
      .filter((s) => {
        if (!query) return true;
        const hay = `${s.fullName} ${s.admissionNo} ${s.rollNo} ${s.classLabel} ${s.sectionLabel}`.toLowerCase();
        return hay.includes(query);
      })
      .slice(0, 20);
  }, [students, payments, monthKey, q]);

  const unpaidTeacherPayroll = useMemo(() => {
    const rows = payroll.filter((r) => r.monthKey === monthKey && r.kind === "TEACHER" && !r.paid);
    const byId = new Map(teachers.map((t) => [t.id, t]));
    return rows
      .map((r) => ({ row: r, teacher: byId.get(r.personId) }))
      .filter((x) => Boolean(x.teacher))
      .slice(0, 12) as Array<{ row: (typeof rows)[number]; teacher: (typeof teachers)[number] }>;
  }, [payroll, teachers, monthKey]);

  if (!ready || !summary) {
    return (
      <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
        Loading finance…
      </div>
    );
  }

  const feeCollectionPct =
    summary.expectedFeesINR <= 0 ? 0 : summary.collectedFeesINR / summary.expectedFeesINR;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Finance overview (demo)
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Fees + payroll visibility for the school owner. This is demo data stored locally.
          </p>
        </div>
        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Month
          </span>
          <select
            value={monthKey}
            onChange={(e) => setMonthKey(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
          >
            {monthOptions.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Fees collected"
          value={formatMoney(summary.collectedFeesINR)}
          sub={`${Math.round(feeCollectionPct * 100)}% of ${formatMoney(summary.expectedFeesINR)} expected`}
          tone="emerald"
        />
        <StatCard
          label="Pending fees"
          value={formatMoney(summary.pendingFeesINR)}
          sub="Expected fees − collected for selected month"
          tone="rose"
        />
        <StatCard
          label="Payroll pending"
          value={formatMoney(summary.payrollPendingINR)}
          sub={`${formatMoney(summary.payrollPaidINR)} paid out of ${formatMoney(summary.payrollDueINR)} due`}
          tone="amber"
        />
        <StatCard
          label="Net cash (fees − payroll paid)"
          value={formatMoney(summary.netCashINR)}
          sub="Operational view (not accounting profit)"
          tone="cyan"
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Collections vs expected
            </p>
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-600">
              <BarChart3 className="h-4 w-4 text-slate-400" />
              {monthKey}
            </div>
          </div>
          <div className="mt-3 space-y-2">
            <ProgressBar value={summary.collectedFeesINR} max={summary.expectedFeesINR} tone="emerald" />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                Collected <span className="font-semibold text-slate-900">{formatMoney(summary.collectedFeesINR)}</span>
              </span>
              <span>
                Expected <span className="font-semibold text-slate-900">{formatMoney(summary.expectedFeesINR)}</span>
              </span>
              <span>
                Pending <span className="font-semibold text-rose-700">{formatMoney(summary.pendingFeesINR)}</span>
              </span>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">By payment method</p>
              <ul className="mt-2 space-y-2">
                {collectionsByMethod.length === 0 ? (
                  <li className="text-xs text-slate-500">No collections recorded.</li>
                ) : (
                  collectionsByMethod.map(([method, amt]) => (
                    <li key={method} className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-semibold text-slate-900">{method}</span>
                      <span className="font-mono text-slate-600">{formatMoney(amt)}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Payroll split</p>
              <div className="mt-2 space-y-2 text-xs text-slate-700">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-slate-900">Teachers</span>
                  <span className="font-mono">{formatMoney(payrollSplit.teacherPending)} pending</span>
                </div>
                <ProgressBar value={payrollSplit.teacherPaid} max={payrollSplit.teacherDue} tone="amber" />
                <div className="flex items-center justify-between gap-3 pt-2">
                  <span className="font-semibold text-slate-900">Staff</span>
                  <span className="font-mono">{formatMoney(payrollSplit.staffPending)} pending</span>
                </div>
                <ProgressBar value={payrollSplit.staffPaid} max={payrollSplit.staffDue} tone="amber" />
                <p className="pt-1 text-[11px] text-slate-500">
                  Staff roles: {demoStaff.filter((s) => s.status === "ACTIVE").map((s) => s.role).join(", ")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Pending hotspots (by class)
          </p>
          <ul className="mt-3 space-y-2">
            {classBreakdown.slice(0, 8).map((r) => (
              <li key={r.label} className="rounded-xl border border-slate-900/10 bg-white/60 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-slate-900">{r.label}</p>
                  <p className="text-[11px] font-mono text-slate-500">{r.count} students</p>
                </div>
                <div className="mt-2">
                  <ProgressBar value={r.collected} max={r.expected} tone="cyan" />
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-slate-600">
                  <span>Collected {formatMoney(r.collected)}</span>
                  <span className="font-semibold text-rose-700">Pending {formatMoney(r.pending)}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Unpaid students (quick actions)
          </p>
          <div className="mt-3 flex items-center gap-2">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search students to mark paid…"
                className="w-full rounded-xl border border-slate-900/10 bg-white/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
              />
            </div>
          </div>

          <ul className="mt-3 divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
            {unpaidStudents.length === 0 ? (
              <li className="px-4 py-3 text-sm text-slate-600">All active students are marked paid for this month.</li>
            ) : (
              unpaidStudents.map((s) => {
                const amt = expectedMonthlyFeeForStudent(s);
                return (
                  <li key={s.id} className="px-4 py-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900">{s.fullName}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {s.classLabel} · {s.sectionLabel} · Adm {s.admissionNo}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-slate-600">{formatMoney(amt)}</span>
                        <button
                          type="button"
                          onClick={() => markFeePaid({ studentId: s.id, monthKey, amountINR: amt, method: "UPI" })}
                          className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          Mark paid
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
          <p className="mt-2 text-[11px] text-slate-500">
            Actions are demo-only and stored locally.
          </p>
        </div>

        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Unpaid teacher payroll (quick actions)
          </p>
          <ul className="mt-3 divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
            {unpaidTeacherPayroll.length === 0 ? (
              <li className="px-4 py-3 text-sm text-slate-600">No pending teacher payroll rows for this month.</li>
            ) : (
              unpaidTeacherPayroll.map(({ row, teacher }) => (
                <li key={`${row.monthKey}:${row.personId}`} className="px-4 py-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{teacher.fullName}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {teacher.designation} · {teacher.subject} · {teacher.employeeId}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-slate-600">{formatMoney(row.amountINR)}</span>
                      <button
                        type="button"
                        onClick={() => markPayrollPaid({ monthKey, kind: "TEACHER", personId: teacher.id })}
                        className="rounded-xl bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                      >
                        Mark paid
                      </button>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
          <p className="mt-2 text-[11px] text-slate-500">
            Payroll rows are seeded for the last 3 months (demo).
          </p>
        </div>
      </div>
    </div>
  );
}

