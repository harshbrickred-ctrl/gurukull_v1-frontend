import { DEMO_TODAY_ISO } from "./parentPortal";

export const FEE_STUDENT_MONTH_KEY = "gurukull_fee_student_months_v1";

export type MonthCellPayment = {
  paidOn: string;
  receiptNo: string;
  paymentMethod: "UPI";
  amountINR: number;
};

/** studentId → monthKey (YYYY-MM) → payment */
export type AllStudentMonthPayments = Record<
  string,
  Record<string, MonthCellPayment>
>;

export function readAllStudentMonthPayments(): AllStudentMonthPayments {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(FEE_STUDENT_MONTH_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as AllStudentMonthPayments;
    }
    return {};
  } catch {
    return {};
  }
}

export function writeAllStudentMonthPayments(data: AllStudentMonthPayments): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(FEE_STUDENT_MONTH_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("gurukull-fee-demo-update"));
}

export function markStudentMonthsPaid(
  studentId: string,
  entries: Array<{ monthKey: string; amountINR: number }>,
  paymentMethod: MonthCellPayment["paymentMethod"] = "UPI",
): { receiptNo: string; paidOn: string } {
  const paidOn = new Date().toISOString().slice(0, 10);
  const receiptNo = `RCPT-GKS-${Date.now().toString(36).toUpperCase()}`;
  const all = readAllStudentMonthPayments();
  const cur = { ...(all[studentId] ?? {}) };
  for (const { monthKey, amountINR } of entries) {
    cur[monthKey] = { paidOn, receiptNo, paymentMethod, amountINR };
  }
  all[studentId] = cur;
  writeAllStudentMonthPayments(all);
  return { receiptNo, paidOn };
}

export function isMonthPaidInSession(
  studentId: string,
  monthKey: string,
  session: AllStudentMonthPayments = readAllStudentMonthPayments(),
): boolean {
  return Boolean(session[studentId]?.[monthKey]);
}
