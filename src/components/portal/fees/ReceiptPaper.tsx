import { formatINR } from "@/lib/demoData/parentPortal";

export type ReceiptLine = { label: string; amountINR: number };

export type ReceiptPaperProps = {
  schoolName: string;
  invoiceNo: string;
  studentName: string;
  termLabel: string;
  academicYear: string;
  paidOnFormatted: string;
  receiptNo: string;
  paymentMethodLabel: string;
  lineItems: ReceiptLine[];
  lateFeeINR?: number;
  totalINR: number;
};

export function ReceiptPaper({
  schoolName,
  invoiceNo,
  studentName,
  termLabel,
  academicYear,
  paidOnFormatted,
  receiptNo,
  paymentMethodLabel,
  lineItems,
  lateFeeINR,
  totalINR,
}: ReceiptPaperProps) {
  return (
    <div className="glass-medium overflow-hidden rounded-2xl border border-slate-900/10">
      <div className="border-b border-slate-900/10 bg-gradient-to-r from-cyan-500/10 via-white to-violet-500/10 px-5 py-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          Payment receipt
        </p>
        <p className="mt-1 text-sm font-semibold text-slate-900">{schoolName}</p>
        <p className="mt-0.5 font-mono text-xs text-slate-600">{receiptNo}</p>
      </div>
      <div className="space-y-4 px-5 py-5 text-sm">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-3">
          <div>
            <dt className="font-medium text-slate-500">Invoice</dt>
            <dd className="mt-0.5 font-mono text-slate-900">{invoiceNo}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Student</dt>
            <dd className="mt-0.5 text-slate-900">{studentName}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Period</dt>
            <dd className="mt-0.5 text-slate-900">
              {termLabel} · {academicYear}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Paid on</dt>
            <dd className="mt-0.5 text-slate-900">{paidOnFormatted}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Method</dt>
            <dd className="mt-0.5 text-slate-900">{paymentMethodLabel}</dd>
          </div>
        </dl>

        <div className="overflow-hidden rounded-xl border border-slate-900/10">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-900/10 bg-white/60 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                <th className="px-3 py-2">Description</th>
                <th className="px-3 py-2 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10">
              {lineItems.map((row) => (
                <tr key={row.label}>
                  <td className="px-3 py-2 text-slate-800">{row.label}</td>
                  <td className="px-3 py-2 text-right font-medium tabular-nums text-slate-900">
                    {formatINR(row.amountINR)}
                  </td>
                </tr>
              ))}
              {lateFeeINR != null && lateFeeINR > 0 ? (
                <tr>
                  <td className="px-3 py-2 text-slate-800">Late fee</td>
                  <td className="px-3 py-2 text-right font-medium tabular-nums text-rose-800">
                    {formatINR(lateFeeINR)}
                  </td>
                </tr>
              ) : null}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-900/10 bg-slate-50/80">
                <td className="px-3 py-2.5 text-xs font-semibold text-slate-600">
                  Total paid
                </td>
                <td className="px-3 py-2.5 text-right text-base font-semibold tabular-nums text-slate-900">
                  ₹{formatINR(totalINR)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <p className="text-center text-[11px] text-slate-500">
          This is a demo receipt for presentation only.
        </p>
      </div>
    </div>
  );
}
