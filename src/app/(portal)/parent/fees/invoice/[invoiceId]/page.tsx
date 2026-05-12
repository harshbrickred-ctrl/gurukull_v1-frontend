import Link from "next/link";
import { notFound } from "next/navigation";

import { InvoiceActions } from "@/components/portal/fees/InvoiceActions";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import {
  demoFeeInvoices,
  findInvoice,
  findStudent,
  formatINR,
  formatInvoiceDate,
  invoiceDueHint,
  invoiceTotalINR,
} from "@/lib/demoData/parentPortal";

export function generateStaticParams() {
  return demoFeeInvoices.map((inv) => ({ invoiceId: inv.id }));
}

export default async function ParentInvoiceDetailPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;
  const inv = findInvoice(invoiceId);
  if (!inv) notFound();

  const student = findStudent(inv.studentId);
  const total = invoiceTotalINR(inv);

  return (
    <PortalPageChrome
      title="Invoice"
      description={`${inv.invoiceNo} · ${student?.fullName ?? "Student"}`}
    >
      <div className="mb-3 text-sm">
        <Link
          href="/parent/fees"
          className="font-medium text-cyan-800 underline-offset-2 hover:underline"
        >
          ← All invoices
        </Link>
      </div>

      <div className="glass-medium surface-lift space-y-5 rounded-2xl border border-slate-900/10 p-5">
        <div className="flex flex-col gap-1 border-b border-slate-900/10 pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-sm font-semibold text-slate-900">
              {inv.invoiceNo}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {student?.fullName ?? "—"} · {inv.termLabel} · {inv.academicYear}
            </p>
          </div>
          <div className="text-left text-sm text-slate-600 sm:text-right">
            <p>
              Issued{" "}
              <span className="font-medium text-slate-800">
                {formatInvoiceDate(inv.issuedOn)}
              </span>
            </p>
            <p className="mt-0.5">
              Due{" "}
              <span className="font-medium text-slate-800">
                {formatInvoiceDate(inv.dueOn)}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                {invoiceDueHint(inv.dueOn)}
              </span>
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-900/10">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-900/10 bg-white/60 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                <th className="px-3 py-2">Description</th>
                <th className="px-3 py-2 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10">
              {inv.lineItems.map((row) => (
                <tr key={row.label}>
                  <td className="px-3 py-2 text-slate-800">{row.label}</td>
                  <td className="px-3 py-2 text-right font-medium tabular-nums text-slate-900">
                    {formatINR(row.amountINR)}
                  </td>
                </tr>
              ))}
              {inv.lateFeeINR != null && inv.lateFeeINR > 0 ? (
                <tr>
                  <td className="px-3 py-2 text-slate-800">Late fee</td>
                  <td className="px-3 py-2 text-right font-medium tabular-nums text-rose-800">
                    {formatINR(inv.lateFeeINR)}
                  </td>
                </tr>
              ) : null}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-900/10 bg-slate-50/80">
                <td className="px-3 py-2.5 text-xs font-semibold text-slate-600">
                  Total
                </td>
                <td className="px-3 py-2.5 text-right text-base font-semibold tabular-nums text-slate-900">
                  ₹{formatINR(total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <InvoiceActions invoice={inv} />
      </div>
    </PortalPageChrome>
  );
}
