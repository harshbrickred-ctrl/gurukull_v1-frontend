"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  effectiveFeeStatus,
  FEE_DEMO_STORAGE_KEY,
  readDemoFeePayments,
} from "@/lib/demoData/feeDemoPayment";
import {
  findStudent,
  formatINR,
  formatInvoiceDate,
  invoiceDueHint,
  invoiceTotalINR,
  type DemoFeeInvoice,
} from "@/lib/demoData/parentPortal";

import { FeeStatusBadge } from "./FeeStatusBadge";

function useFeeDemoSessionBump(): void {
  const [, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-fee-demo-update", bump);
    const onStorage = (e: StorageEvent) => {
      if (e.key === FEE_DEMO_STORAGE_KEY) bump();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("gurukull-fee-demo-update", bump);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
}

export function FeesInvoiceTable({ invoices }: { invoices: DemoFeeInvoice[] }) {
  useFeeDemoSessionBump();
  const session = readDemoFeePayments();

  return (
    <div className="glass-medium surface-lift overflow-hidden rounded-2xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-900/10 bg-white/50 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Term</th>
              <th className="px-4 py-3">Due</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right"> </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900/10">
            {invoices.map((inv) => {
              const student = findStudent(inv.studentId);
              const status = effectiveFeeStatus(inv, session);
              const total = invoiceTotalINR(inv);
              return (
                <tr
                  key={inv.id}
                  className="motion-safe:transition-colors motion-safe:duration-200 hover:bg-slate-50/60"
                >
                  <td className="px-4 py-3 font-mono text-xs text-slate-800">
                    {inv.invoiceNo}
                  </td>
                  <td className="px-4 py-3 text-slate-900">
                    {student?.fullName ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {inv.termLabel}
                    <span className="mt-0.5 block text-[11px] text-slate-500">
                      {inv.academicYear}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <span className="text-slate-800">
                      {formatInvoiceDate(inv.dueOn)}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-slate-500">
                      {invoiceDueHint(inv.dueOn)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-900">
                    ₹{formatINR(total)}
                  </td>
                  <td className="px-4 py-3">
                    <FeeStatusBadge status={status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/parent/fees/invoice/${inv.id}`}
                      className="text-xs font-semibold text-cyan-700 underline-offset-2 hover:text-cyan-800 hover:underline"
                    >
                      View
                    </Link>
                    {status === "PAID" ? (
                      <Link
                        href={`/parent/fees/invoice/${inv.id}/receipt`}
                        className="ml-2 text-xs font-semibold text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
                      >
                        Receipt
                      </Link>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
