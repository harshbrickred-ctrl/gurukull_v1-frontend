import { readAdminStudents, type AdminStudent } from "./adminStudentsStore";
import { readAdminTeachers, type AdminTeacher } from "./adminTeachersStore";
import { formatINR } from "./parentPortal";

export const ADMIN_FINANCE_PAYMENTS_KEY = "gurukull_admin_finance_payments_v1";
export const ADMIN_FINANCE_PAYROLL_KEY = "gurukull_admin_finance_payroll_v1";

export type FinanceTxnKind = "STUDENT_FEE" | "TEACHER_SALARY" | "STAFF_SALARY" | "EXPENSE";

export type FinanceTxn = {
  id: string;
  kind: FinanceTxnKind;
  atISO: string;
  amountINR: number;
  refId?: string; // studentId / teacherId / staffId
  refLabel: string; // display label
  note: string;
  monthKey: string; // YYYY-MM
};

export type StaffMember = {
  id: string;
  fullName: string;
  role: string; // e.g. "Accountant", "Driver"
  monthlySalaryINR: number;
  status: "ACTIVE" | "INACTIVE";
};

export type PayrollRow = {
  monthKey: string; // YYYY-MM
  kind: "TEACHER" | "STAFF";
  personId: string;
  amountINR: number;
  paid: boolean;
  paidOnISO?: string;
};

function safeArray<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function nowISO(): string {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `${prefix}_${crypto.randomUUID()}`
    : `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function monthKeyFromISO(iso: string): string {
  return iso.slice(0, 7);
}

export function monthKeyTodayLocal(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function lastNMonthKeys(n: number, fromMonthKey = monthKeyTodayLocal()): string[] {
  const [y0, m0] = fromMonthKey.split("-").map(Number);
  if (!y0 || !m0) return [fromMonthKey];
  const out: string[] = [];
  let y = y0;
  let m = m0; // 1..12
  for (let i = 0; i < n; i++) {
    out.push(`${y}-${String(m).padStart(2, "0")}`);
    m -= 1;
    if (m < 1) {
      m = 12;
      y -= 1;
    }
  }
  return out;
}

// --- Fee model (expected vs paid) ---

const CLASS_BASE_MONTHLY: Record<string, number> = {
  "Class 5": 4_800,
  "Class 6": 9_200,
  "Class 8": 12_500,
};

export function expectedMonthlyFeeForStudent(s: Pick<AdminStudent, "classLabel" | "id">): number {
  const base = CLASS_BASE_MONTHLY[s.classLabel] ?? 6_000;
  // Demo: some students have transport
  const transport = s.id.endsWith("2") || s.id.endsWith("7") ? 1_000 : 0;
  return base + transport;
}

export type FeePayment = {
  id: string;
  studentId: string;
  monthKey: string; // YYYY-MM
  amountINR: number;
  paidOnISO: string; // YYYY-MM-DD
  method: "UPI" | "Cash" | "Card" | "NetBanking";
  receiptNo: string;
};

export function readAdminFeePayments(): FeePayment[] {
  if (typeof window === "undefined") return [];
  const cur = safeArray<FeePayment>(localStorage.getItem(ADMIN_FINANCE_PAYMENTS_KEY));
  if (cur.length > 0) return cur;

  // Seed: create some realistic payments for last 3 months
  const students = readAdminStudents();
  const months = lastNMonthKeys(3);
  const seeded: FeePayment[] = [];
  for (const s of students) {
    const expected = expectedMonthlyFeeForStudent(s);
    for (const mk of months) {
      // 55% paid for older months, 25% for current month
      const isCurrent = mk === monthKeyTodayLocal();
      const p = isCurrent ? 0.25 : 0.55;
      if (Math.random() > p) continue;
      const paidOnISO = `${mk}-0${Math.floor(Math.random() * 8) + 1}`.replace("-00", "-01");
      const method: FeePayment["method"] = Math.random() > 0.75 ? "Cash" : "UPI";
      seeded.push({
        id: makeId("fee"),
        studentId: s.id,
        monthKey: mk,
        amountINR: expected,
        paidOnISO,
        method,
        receiptNo: `RCPT-${mk.replace("-", "")}-${s.admissionNo.slice(-3)}-${Math.floor(Math.random() * 900 + 100)}`,
      });
    }
  }
  localStorage.setItem(ADMIN_FINANCE_PAYMENTS_KEY, JSON.stringify(seeded));
  return seeded;
}

export function writeAdminFeePayments(next: FeePayment[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_FINANCE_PAYMENTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-admin-finance-update"));
}

export function markFeePaid(args: {
  studentId: string;
  monthKey: string;
  amountINR: number;
  method?: FeePayment["method"];
}): FeePayment {
  const cur = readAdminFeePayments();
  const exists = cur.find((p) => p.studentId === args.studentId && p.monthKey === args.monthKey);
  if (exists) return exists;
  const method = args.method ?? "UPI";
  const paidOnISO = nowISO().slice(0, 10);
  const created: FeePayment = {
    id: makeId("fee"),
    studentId: args.studentId,
    monthKey: args.monthKey,
    amountINR: args.amountINR,
    paidOnISO,
    method,
    receiptNo: `RCPT-${Date.now().toString(36).toUpperCase()}`,
  };
  writeAdminFeePayments([created, ...cur].slice(0, 10_000));
  return created;
}

export function isFeePaid(studentId: string, monthKey: string, payments = readAdminFeePayments()): boolean {
  return payments.some((p) => p.studentId === studentId && p.monthKey === monthKey);
}

// --- Payroll model ---

export const demoStaff: StaffMember[] = [
  { id: "stf_001", fullName: "Suresh Kale", role: "Accountant", monthlySalaryINR: 32_000, status: "ACTIVE" },
  { id: "stf_002", fullName: "Neha Dube", role: "Reception", monthlySalaryINR: 24_000, status: "ACTIVE" },
  { id: "stf_003", fullName: "Ramesh Patil", role: "Driver", monthlySalaryINR: 20_000, status: "ACTIVE" },
  { id: "stf_004", fullName: "Asha Rao", role: "Housekeeping", monthlySalaryINR: 18_000, status: "ACTIVE" },
];

function teacherMonthlySalaryINR(t: AdminTeacher): number {
  // Very rough slabs for demo
  if (t.designation.toUpperCase().includes("PGT")) return 72_000;
  if (t.designation.toUpperCase().includes("TGT")) return 56_000;
  return 38_000;
}

export function readAdminPayrollRows(): PayrollRow[] {
  if (typeof window === "undefined") return [];
  const cur = safeArray<PayrollRow>(localStorage.getItem(ADMIN_FINANCE_PAYROLL_KEY));
  if (cur.length > 0) return cur;

  const months = lastNMonthKeys(3);
  const teachers = readAdminTeachers().filter((t) => t.status === "ACTIVE");
  const staff = demoStaff.filter((s) => s.status === "ACTIVE");
  const seed: PayrollRow[] = [];
  for (const mk of months) {
    const isCurrent = mk === monthKeyTodayLocal();
    for (const t of teachers) {
      const amt = teacherMonthlySalaryINR(t);
      const paid = !isCurrent && Math.random() > 0.15;
      seed.push({
        monthKey: mk,
        kind: "TEACHER",
        personId: t.id,
        amountINR: amt,
        paid,
        paidOnISO: paid ? `${mk}-28` : undefined,
      });
    }
    for (const s of staff) {
      const paid = !isCurrent && Math.random() > 0.1;
      seed.push({
        monthKey: mk,
        kind: "STAFF",
        personId: s.id,
        amountINR: s.monthlySalaryINR,
        paid,
        paidOnISO: paid ? `${mk}-28` : undefined,
      });
    }
  }
  localStorage.setItem(ADMIN_FINANCE_PAYROLL_KEY, JSON.stringify(seed));
  return seed;
}

export function writeAdminPayrollRows(next: PayrollRow[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_FINANCE_PAYROLL_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-admin-finance-update"));
}

export function markPayrollPaid(args: {
  monthKey: string;
  kind: PayrollRow["kind"];
  personId: string;
}): void {
  const cur = readAdminPayrollRows();
  const t = nowISO().slice(0, 10);
  const next = cur.map((r) =>
    r.monthKey === args.monthKey && r.kind === args.kind && r.personId === args.personId
      ? { ...r, paid: true, paidOnISO: t }
      : r,
  );
  writeAdminPayrollRows(next);
}

// --- Derived summary helpers ---

export function financeSummaryForMonth(monthKey: string): {
  expectedFeesINR: number;
  collectedFeesINR: number;
  pendingFeesINR: number;
  payrollDueINR: number;
  payrollPaidINR: number;
  payrollPendingINR: number;
  netCashINR: number;
} {
  const students = readAdminStudents().filter((s) => s.status === "ACTIVE");
  const payments = readAdminFeePayments();
  const payroll = readAdminPayrollRows();

  const expectedFeesINR = students.reduce((s, st) => s + expectedMonthlyFeeForStudent(st), 0);
  const collectedFeesINR = payments
    .filter((p) => p.monthKey === monthKey)
    .reduce((s, p) => s + p.amountINR, 0);
  const pendingFeesINR = Math.max(0, expectedFeesINR - collectedFeesINR);

  const payrollRows = payroll.filter((r) => r.monthKey === monthKey);
  const payrollDueINR = payrollRows.reduce((s, r) => s + r.amountINR, 0);
  const payrollPaidINR = payrollRows.filter((r) => r.paid).reduce((s, r) => s + r.amountINR, 0);
  const payrollPendingINR = Math.max(0, payrollDueINR - payrollPaidINR);

  const netCashINR = collectedFeesINR - payrollPaidINR;

  return {
    expectedFeesINR,
    collectedFeesINR,
    pendingFeesINR,
    payrollDueINR,
    payrollPaidINR,
    payrollPendingINR,
    netCashINR,
  };
}

export function formatMoney(n: number): string {
  return formatINR(n);
}

