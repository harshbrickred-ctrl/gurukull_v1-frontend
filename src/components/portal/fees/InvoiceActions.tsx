"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  effectiveFeeStatus,
  readDemoFeePayments,
  writeDemoFeePayment,
  type StoredDemoPayment,
} from "@/lib/demoData/feeDemoPayment";
import type { DemoFeeInvoice } from "@/lib/demoData/parentPortal";

import { FeeStatusBadge } from "./FeeStatusBadge";

export function InvoiceActions({ invoice }: { invoice: DemoFeeInvoice }) {
  const router = useRouter();
  const [session, setSession] = useState<Record<string, StoredDemoPayment>>(
    {},
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sync = () => setSession({ ...readDemoFeePayments() });
    sync();
    window.addEventListener("gurukull-fee-demo-update", sync);
    return () => window.removeEventListener("gurukull-fee-demo-update", sync);
  }, [invoice.id]);

  const status = effectiveFeeStatus(invoice, session);
  const receiptHref = `/parent/fees/invoice/${invoice.id}/receipt`;

  async function payDemo() {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 900));
    const paidOn = new Date().toISOString().slice(0, 10);
    const receiptNo = `RCPT-DEMO-${Date.now().toString(36).toUpperCase()}`;
    writeDemoFeePayment(invoice.id, {
      paidOn,
      receiptNo,
      paymentMethod: "UPI",
    });
    setBusy(false);
    router.push(receiptHref);
  }

  return (
    <div className="flex flex-col gap-4 border-t border-slate-900/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-slate-500">Status</span>
        <FeeStatusBadge status={status} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {status === "PAID" ? (
          <Link
            href={receiptHref}
            className="rounded-xl border border-slate-900/15 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-cyan-500/30 hover:bg-white hover:text-cyan-900"
          >
            View receipt
          </Link>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={payDemo}
            className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white shadow transition enabled:hover:bg-cyan-700 disabled:opacity-55"
          >
            {busy ? "Processing…" : "Pay now (demo)"}
          </button>
        )}
        <Link
          href="/parent/fees"
          className="rounded-xl px-3 py-2 text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
        >
          Back to invoices
        </Link>
      </div>
    </div>
  );
}
