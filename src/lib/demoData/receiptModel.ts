import type { ReceiptPaperProps } from "@/components/portal/fees/ReceiptPaper";
import type { StoredDemoPayment } from "./feeDemoPayment";
import {
  demoParent,
  findStudent,
  formatInvoiceDate,
  invoiceTotalINR,
  type DemoFeeInvoice,
} from "./parentPortal";

export function buildReceiptPaperProps(
  inv: DemoFeeInvoice,
  session?: StoredDemoPayment | null,
): ReceiptPaperProps {
  const student = findStudent(inv.studentId);
  const paidOn = session?.paidOn ?? inv.paidOn ?? "";
  const receiptNo = session?.receiptNo ?? inv.receiptNo ?? "—";
  const method = session?.paymentMethod ?? inv.paymentMethod ?? "UPI";
  return {
    schoolName: demoParent.schoolName,
    invoiceNo: inv.invoiceNo,
    studentName: student?.fullName ?? "—",
    termLabel: inv.termLabel,
    academicYear: inv.academicYear,
    paidOnFormatted: paidOn ? formatInvoiceDate(paidOn) : "—",
    receiptNo,
    paymentMethodLabel: method,
    lineItems: inv.lineItems.map(({ label, amountINR }) => ({ label, amountINR })),
    lateFeeINR: inv.lateFeeINR,
    totalINR: invoiceTotalINR(inv),
  };
}
