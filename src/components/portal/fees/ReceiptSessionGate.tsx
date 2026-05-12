"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { readDemoFeePayments } from "@/lib/demoData/feeDemoPayment";
import { buildReceiptPaperProps } from "@/lib/demoData/receiptModel";
import type { DemoFeeInvoice } from "@/lib/demoData/parentPortal";

import { ReceiptPaper } from "./ReceiptPaper";

export function ReceiptSessionGate({ invoice }: { invoice: DemoFeeInvoice }) {
  const [ready, setReady] = useState(false);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    const check = () => {
      const s = readDemoFeePayments()[invoice.id];
      setHasSession(!!s);
      setReady(true);
    };
    check();
    window.addEventListener("gurukull-fee-demo-update", check);
    return () => window.removeEventListener("gurukull-fee-demo-update", check);
  }, [invoice.id]);

  if (!ready) {
    return (
      <div className="glass-medium rounded-2xl border border-slate-900/10 px-5 py-10 text-center text-sm text-slate-500">
        Loading receipt…
      </div>
    );
  }

  if (!hasSession) {
    return (
      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 px-5 py-8 text-center">
        <p className="text-sm font-medium text-slate-900">No payment on file</p>
        <p className="mt-2 text-xs text-slate-600">
          Complete the demo payment from the invoice screen to generate a receipt
          for this invoice.
        </p>
        <Link
          href={`/parent/fees/invoice/${invoice.id}`}
          className="mt-5 inline-flex rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700"
        >
          Open invoice
        </Link>
      </div>
    );
  }

  const session = readDemoFeePayments()[invoice.id]!;
  return (
    <div className="space-y-4">
      <ReceiptPaper {...buildReceiptPaperProps(invoice, session)} />
      <div className="flex flex-wrap gap-3">
        <Link
          href="/parent/fees"
          className="text-sm font-medium text-cyan-800 underline-offset-2 hover:underline"
        >
          Back to all invoices
        </Link>
        <Link
          href={`/parent/fees/invoice/${invoice.id}`}
          className="text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
        >
          Invoice detail
        </Link>
      </div>
    </div>
  );
}
