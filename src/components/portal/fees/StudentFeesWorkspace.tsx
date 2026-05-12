"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  markStudentMonthsPaid,
  readAllStudentMonthPayments,
} from "@/lib/demoData/feeStudentMonthSession";
import {
  FEES_ACADEMIC_YEAR_LABEL,
  buildReceiptText,
  effectiveMonthStatus,
  getFeeStructureForStudent,
  getMonthlyFeeRowsForStudent,
  outstandingINRForStudent,
  previewPayBundle,
  type MonthlyFeeRow,
  type MonthlyFeeStatus,
  type PayCadence,
} from "@/lib/demoData/parentFeesWorkflow";
import { useMergedParentProfile } from "@/lib/demoData/useMergedParentProfile";
import { findStudent, formatINR, formatInvoiceDate } from "@/lib/demoData/parentPortal";
import type { DemoParentProfile, DemoStudent } from "@/lib/demoData/parentPortal";

const CADENCE_OPTIONS: Array<{
  value: PayCadence;
  label: string;
  hint: string;
}> = [
  { value: 1, label: "Monthly", hint: "Next unpaid month" },
  { value: 3, label: "Quarterly", hint: "Up to 3 unpaid months" },
  { value: 6, label: "Half-yearly", hint: "Up to 6 unpaid months" },
  { value: 12, label: "Yearly", hint: "Up to 12 unpaid months" },
];

function statusBadge(status: MonthlyFeeStatus) {
  const map: Record<MonthlyFeeStatus, string> = {
    PAID: "bg-emerald-500/15 text-emerald-900 ring-emerald-500/25",
    DUE: "bg-amber-500/15 text-amber-900 ring-amber-500/25",
    PENDING: "bg-slate-200/80 text-slate-700 ring-slate-400/20",
    OVERDUE: "bg-rose-500/15 text-rose-900 ring-rose-500/25",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${map[status]}`}
    >
      {status === "PENDING" ? "Upcoming" : status}
    </span>
  );
}

function downloadTextFile(filename: string, body: string) {
  const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  a.click();
  URL.revokeObjectURL(url);
}

function cadenceLabel(v: PayCadence): string {
  return CADENCE_OPTIONS.find((o) => o.value === v)?.label ?? "Custom";
}

export function StudentFeesWorkspace({ student }: { student: DemoStudent }) {
  const parentProfile = useMergedParentProfile();
  const [cadence, setCadence] = useState<PayCadence>(1);
  const [tick, setTick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [lastPaid, setLastPaid] = useState<{
    receiptNo: string;
    paidOn: string;
    totalINR: number;
    monthKeys: string[];
    cadence: PayCadence;
  } | null>(null);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-fee-demo-update", bump);
    return () => window.removeEventListener("gurukull-fee-demo-update", bump);
  }, []);

  const structure = useMemo(() => getFeeStructureForStudent(student), [student]);
  const rows = useMemo(
    () => getMonthlyFeeRowsForStudent(student.id),
    [student.id],
  );

  const preview = useMemo(
    () => previewPayBundle(student.id, cadence, readAllStudentMonthPayments()),
    [student.id, cadence, tick],
  );

  const outstanding = useMemo(
    () => outstandingINRForStudent(student.id, readAllStudentMonthPayments()),
    [student.id, tick],
  );

  const payNow = useCallback(async () => {
    const live = previewPayBundle(student.id, cadence, readAllStudentMonthPayments());
    if (live.rows.length === 0) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 700));
    const entries = live.rows.map((r) => ({
      monthKey: r.monthKey,
      amountINR: r.amountINR,
    }));
    const { receiptNo, paidOn } = markStudentMonthsPaid(student.id, entries);
    setLastPaid({
      receiptNo,
      paidOn,
      totalINR: live.totalINR,
      monthKeys: live.rows.map((r) => r.monthKey),
      cadence,
    });
    setBusy(false);
  }, [student.id, cadence, parentProfile.fullName, parentProfile.schoolName]);

  const receiptDownload = (label: string, body: string) => {
    downloadTextFile(`gurukull-fee-receipt-${label}.txt`, body);
  };

  const lastReceiptBody =
    lastPaid &&
    buildReceiptText({
      schoolName: parentProfile.schoolName,
      parentName: parentProfile.fullName,
      studentName: student.fullName,
      classLabel: student.classLabel,
      receiptNo: lastPaid.receiptNo,
      paidOn: lastPaid.paidOn,
      months: rows
        .filter((r) => lastPaid.monthKeys.includes(r.monthKey))
        .map((r) => ({
          label: r.label,
          monthKey: r.monthKey,
          amountINR: r.amountINR,
        })),
      totalINR: lastPaid.totalINR,
      cadenceLabel: cadenceLabel(lastPaid.cadence),
    });

  return (
    <div className="space-y-6 print:space-y-4">
      {/* Top — child & account context */}
      <section className="glass-medium surface-lift overflow-hidden rounded-2xl border border-slate-900/10">
        <div className="flex flex-col gap-4 border-b border-slate-900/10 bg-gradient-to-r from-slate-50/90 to-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-900/10 bg-slate-100">
              <Image
                src={student.photoUrl}
                alt=""
                fill
                className="object-cover object-top"
                sizes="64px"
                aria-hidden
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                Fee account
              </p>
              <h2 className="truncate text-lg font-semibold text-slate-900 sm:text-xl">
                {student.fullName}
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                {student.classLabel} · Section {student.sectionLabel} · Roll{" "}
                {student.rollNo}
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-500">
                {student.admissionNo}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-1 rounded-xl border border-slate-900/10 bg-white/70 px-4 py-3 text-sm">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              Outstanding (demo, through today)
            </span>
            <span className="text-2xl font-bold tabular-nums text-slate-900">
              ₹{formatINR(outstanding)}
            </span>
            <span className="text-xs text-slate-500">{parentProfile.schoolName}</span>
          </div>
        </div>
        <div className="grid gap-3 p-4 text-xs text-slate-600 sm:grid-cols-2 sm:p-5">
          <p>
            <span className="font-semibold text-slate-700">Parent / guardian:</span>{" "}
            {parentProfile.fullName}
          </p>
          <p>
            <span className="font-semibold text-slate-700">Contact:</span>{" "}
            {parentProfile.phone} · {parentProfile.email}
          </p>
        </div>
      </section>

      {/* Middle — structure | monthly ledger */}
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-8 lg:divide-x lg:divide-slate-900/10">
        <div className="min-w-0 space-y-3 lg:pr-6">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Fee structure · {structure.classLabel}
          </h3>
          <p className="text-xs text-slate-600">
            Components that make up the recurring monthly fee for this class. Your
            child&apos;s actual monthly row matches the total below (transport only
            if opted).
          </p>
          <div className="glass-medium overflow-hidden rounded-xl border border-slate-900/10">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/10 bg-white/60 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  <th className="px-3 py-2">Component</th>
                  <th className="px-3 py-2 text-right">₹ / mo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/10">
                {structure.lines.map((line) => (
                  <tr key={line.label}>
                    <td className="px-3 py-2">
                      <span className="font-medium text-slate-900">{line.label}</span>
                      <span className="mt-0.5 block text-[11px] text-slate-500">
                        {line.note}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums text-slate-900">
                      {formatINR(line.amountINR)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-900/10 bg-slate-50/80">
                  <td className="px-3 py-2.5 text-xs font-semibold text-slate-700">
                    Typical monthly total
                  </td>
                  <td className="px-3 py-2.5 text-right text-sm font-bold tabular-nums text-slate-900">
                    ₹{formatINR(structure.monthlyTotalINR)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="min-w-0 space-y-3 lg:pl-6">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Month-wise ledger · {FEES_ACADEMIC_YEAR_LABEL}
          </h3>
          <p className="text-xs text-slate-600">
            Each row is one calendar month in the academic year. Status updates when
            you pay from this page (demo: stored in your browser).
          </p>
          <div className="glass-medium max-h-[min(52vh,22rem)] overflow-y-auto overflow-x-auto rounded-xl border border-slate-900/10 lg:max-h-[min(60vh,26rem)]">
            <table className="w-full min-w-[20rem] text-left text-xs">
              <thead className="sticky top-0 z-[1] border-b border-slate-900/10 bg-white/90 backdrop-blur-sm">
                <tr className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                  <th className="px-2 py-2">Month</th>
                  <th className="px-2 py-2">Due</th>
                  <th className="px-2 py-2 text-right">Amount</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/10">
                {rows.map((row) => (
                  <MonthRowCells
                    key={row.monthKey}
                    row={row}
                    studentId={student.id}
                    studentName={student.fullName}
                    parentProfile={parentProfile}
                    onDownload={(body, id) =>
                      receiptDownload(id, body)
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom — pay bundle */}
      <section className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5 print:border-slate-300">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Pay fees
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Pick how many upcoming <strong>unpaid</strong> months you want to clear (from
          the earliest due). The amount updates automatically (demo — no real payment).
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {CADENCE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCadence(opt.value)}
              className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                cadence === opt.value
                  ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-950 ring-1 ring-cyan-500/30"
                  : "border-slate-900/10 bg-white/60 text-slate-700 hover:border-slate-900/20"
              }`}
            >
              <span className="block">{opt.label}</span>
              <span className="mt-0.5 block text-[10px] font-normal text-slate-500">
                {opt.hint}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm">
          {preview.rows.length === 0 ? (
            <p className="font-medium text-emerald-800">
              Nothing to pay right now — all months through today are settled in this
              demo.
            </p>
          ) : (
            <>
              <p className="text-slate-700">
                <span className="font-semibold text-slate-900">Covering:</span>{" "}
                {preview.rows.map((r) => r.label).join(" · ")}
              </p>
              <p className="mt-2 text-lg font-bold tabular-nums text-slate-900">
                ₹{formatINR(preview.totalINR)}
              </p>
            </>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy || preview.rows.length === 0}
            onClick={payNow}
            className="rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition enabled:hover:bg-cyan-700 disabled:opacity-45"
          >
            {busy ? "Processing…" : "Pay now (demo)"}
          </button>
          <Link
            href="/parent/fees"
            className="text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
          >
            ← All children
          </Link>
        </div>

        {lastPaid && lastReceiptBody ? (
          <div className="mt-5 rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3 text-sm">
            <p className="font-semibold text-emerald-950">
              Payment recorded · Receipt {lastPaid.receiptNo}
            </p>
            <p className="mt-1 text-xs text-emerald-900/90">
              Paid on {formatInvoiceDate(lastPaid.paidOn)} ·{" "}
              {cadenceLabel(lastPaid.cadence)} bundle · ₹
              {formatINR(lastPaid.totalINR)}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  receiptDownload(
                    lastPaid.receiptNo,
                    lastReceiptBody,
                  )
                }
                className="rounded-lg border border-emerald-700/30 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-950 hover:bg-emerald-50"
              >
                Download receipt (.txt)
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function MonthRowCells({
  row,
  studentId,
  studentName,
  parentProfile,
  onDownload,
}: {
  row: MonthlyFeeRow;
  studentId: string;
  studentName: string;
  parentProfile: DemoParentProfile;
  onDownload: (body: string, id: string) => void;
}) {
  const session = readAllStudentMonthPayments();
  const st = effectiveMonthStatus(row, studentId, session);
  const cell = session[studentId]?.[row.monthKey];

  const singleReceipt =
    st === "PAID" && cell
      ? buildReceiptText({
          schoolName: parentProfile.schoolName,
          parentName: parentProfile.fullName,
          studentName,
          classLabel: findStudent(studentId)?.classLabel ?? "",
          receiptNo: cell.receiptNo,
          paidOn: cell.paidOn,
          months: [
            {
              label: row.label,
              monthKey: row.monthKey,
              amountINR: cell.amountINR,
            },
          ],
          totalINR: cell.amountINR,
          cadenceLabel: "Single month",
        })
      : null;

  return (
    <tr className="hover:bg-slate-50/70">
      <td className="px-2 py-1.5 font-medium text-slate-900">{row.label}</td>
      <td className="px-2 py-1.5 text-[11px] text-slate-600">
        {formatInvoiceDate(row.dueOn)}
      </td>
      <td className="px-2 py-1.5 text-right font-semibold tabular-nums text-slate-900">
        ₹{formatINR(row.amountINR)}
      </td>
      <td className="px-2 py-1.5">{statusBadge(st)}</td>
      <td className="px-2 py-1.5 text-right">
        {singleReceipt && cell ? (
          <button
            type="button"
            onClick={() => onDownload(singleReceipt, cell.receiptNo)}
            className="text-[11px] font-semibold text-cyan-800 underline-offset-2 hover:underline"
          >
            Download
          </button>
        ) : st === "PAID" ? (
          <span className="text-[10px] text-slate-500">On file</span>
        ) : (
          <span className="text-slate-400">—</span>
        )}
      </td>
    </tr>
  );
}
