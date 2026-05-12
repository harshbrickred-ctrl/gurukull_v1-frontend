import type { DemoFeeInvoice, FeeStatus } from "./parentPortal";

export const FEE_DEMO_STORAGE_KEY = "gurukull_fee_demo_v1";

export type StoredDemoPayment = {
  paidOn: string;
  receiptNo: string;
  paymentMethod: NonNullable<DemoFeeInvoice["paymentMethod"]>;
};

export function readDemoFeePayments(): Record<string, StoredDemoPayment> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(FEE_DEMO_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, StoredDemoPayment>;
    }
    return {};
  } catch {
    return {};
  }
}

export function writeDemoFeePayment(
  invoiceId: string,
  data: StoredDemoPayment,
): void {
  if (typeof window === "undefined") return;
  const cur = readDemoFeePayments();
  cur[invoiceId] = data;
  localStorage.setItem(FEE_DEMO_STORAGE_KEY, JSON.stringify(cur));
  window.dispatchEvent(new CustomEvent("gurukull-fee-demo-update"));
}

export function effectiveFeeStatus(
  invoice: DemoFeeInvoice,
  session: Record<string, StoredDemoPayment> = readDemoFeePayments(),
): FeeStatus {
  if (invoice.status === "PAID") return "PAID";
  if (session[invoice.id]) return "PAID";
  return invoice.status;
}
