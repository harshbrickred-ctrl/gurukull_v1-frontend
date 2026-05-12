import Link from "next/link";
import { notFound } from "next/navigation";

import { ReceiptPaper } from "@/components/portal/fees/ReceiptPaper";
import { ReceiptSessionGate } from "@/components/portal/fees/ReceiptSessionGate";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { buildReceiptPaperProps } from "@/lib/demoData/receiptModel";
import { demoFeeInvoices, findInvoice } from "@/lib/demoData/parentPortal";

export function generateStaticParams() {
  return demoFeeInvoices.map((inv) => ({ invoiceId: inv.id }));
}

export default async function ParentInvoiceReceiptPage({
  params,
}: {
  params: Promise<{ invoiceId: string }>;
}) {
  const { invoiceId } = await params;
  const inv = findInvoice(invoiceId);
  if (!inv) notFound();

  return (
    <PortalPageChrome
      title="Receipt"
      description="Payment confirmation for this invoice."
    >
      <div className="mb-3 text-sm">
        <Link
          href="/parent/fees"
          className="font-medium text-cyan-800 underline-offset-2 hover:underline"
        >
          ← All invoices
        </Link>
      </div>

      {inv.status === "PAID" ? (
        <div className="space-y-4">
          <ReceiptPaper {...buildReceiptPaperProps(inv)} />
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/parent/fees/invoice/${inv.id}`}
              className="text-sm font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
            >
              Invoice detail
            </Link>
          </div>
        </div>
      ) : (
        <ReceiptSessionGate invoice={inv} />
      )}
    </PortalPageChrome>
  );
}
