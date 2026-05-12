import { DEMO_TODAY_ISO, demoParent, findStudent, formatINR } from "./parentPortal";
import type { DemoStudent } from "./parentPortal";
import {
  isMonthPaidInSession,
  readAllStudentMonthPayments,
} from "./feeStudentMonthSession";

export const FEES_ACADEMIC_YEAR_LABEL = "2026–27";

export type MonthlyFeeStatus = "PAID" | "DUE" | "PENDING" | "OVERDUE";

export type MonthlyFeeRow = {
  monthKey: string;
  label: string;
  amountINR: number;
  dueOn: string;
  baseStatus: MonthlyFeeStatus;
};

export type FeeStructureLine = {
  label: string;
  amountINR: number;
  note: string;
};

export type ClassFeeStructure = {
  classLabel: string;
  monthlyTotalINR: number;
  lines: FeeStructureLine[];
};

const CLASS_BASE_MONTHLY: Record<string, number> = {
  "Class 5": 4_800,
  "Class 6": 9_200,
  "Class 8": 12_500,
};

/** 12 statuses in academic order (Apr → Mar) per student — demo narrative. */
const BASE_STATUS_ROWS: Record<string, MonthlyFeeStatus[]> = {
  stu_001: [
    "PAID",
    "DUE",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
  ],
  stu_002: [
    "PAID",
    "OVERDUE",
    "DUE",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
  ],
  stu_003: [
    "PAID",
    "PAID",
    "DUE",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
    "PENDING",
  ],
};

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function academicFeeMonths(): Array<{
  monthKey: string;
  label: string;
  dueOn: string;
}> {
  const out: Array<{ monthKey: string; label: string; dueOn: string }> = [];
  let y = 2026;
  let m0 = 3;
  for (let i = 0; i < 12; i++) {
    const monthKey = `${y}-${pad2(m0 + 1)}`;
    const label = new Date(y, m0, 1).toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    });
    let dueY = y;
    let dueM0 = m0 + 1;
    if (dueM0 > 11) {
      dueM0 = 0;
      dueY += 1;
    }
    const dueOn = `${dueY}-${pad2(dueM0 + 1)}-10`;
    out.push({ monthKey, label, dueOn });
    m0 += 1;
    if (m0 > 11) {
      m0 = 0;
      y += 1;
    }
  }
  return out;
}

function monthlyAmountForStudent(studentId: string): number {
  const s = findStudent(studentId);
  const base = s ? (CLASS_BASE_MONTHLY[s.classLabel] ?? 6_000) : 6_000;
  const transport = studentId === "stu_002" ? 1_000 : 0;
  return base + transport;
}

export function getMonthlyFeeRowsForStudent(studentId: string): MonthlyFeeRow[] {
  const months = academicFeeMonths();
  const statuses = BASE_STATUS_ROWS[studentId] ?? BASE_STATUS_ROWS["stu_001"]!;
  const amt = monthlyAmountForStudent(studentId);
  return months.map((m, i) => ({
    monthKey: m.monthKey,
    label: m.label,
    dueOn: m.dueOn,
    amountINR: amt,
    baseStatus: statuses[i] ?? "PENDING",
  }));
}

export function effectiveMonthStatus(
  row: MonthlyFeeRow,
  studentId: string,
  session = readAllStudentMonthPayments(),
): MonthlyFeeStatus {
  if (isMonthPaidInSession(studentId, row.monthKey, session)) return "PAID";
  if (row.monthKey > DEMO_TODAY_ISO.slice(0, 7)) return "PENDING";
  return row.baseStatus;
}

export function getFeeStructureForStudent(
  student: DemoStudent,
): ClassFeeStructure {
  const base = CLASS_BASE_MONTHLY[student.classLabel] ?? 6_000;
  const transport = student.id === "stu_002" ? 1_000 : 0;
  const lab = Math.round(base * 0.12);
  const activity = Math.round(base * 0.08);
  const tuition = base - lab - activity;
  return {
    classLabel: student.classLabel,
    monthlyTotalINR: base + transport,
    lines: [
      {
        label: "Tuition & instruction",
        amountINR: tuition,
        note: "Core monthly (class slab)",
      },
      { label: "Computer / science lab", amountINR: lab, note: "Monthly" },
      { label: "Activities & clubs", amountINR: activity, note: "Monthly" },
      {
        label: "Transport (if opted)",
        amountINR: transport,
        note:
          transport > 0 ? "Added for this student" : "Not opted for this student",
      },
    ],
  };
}

export type PayCadence = 1 | 3 | 6 | 12;

export function unpaidMonthRowsInOrder(
  studentId: string,
  session = readAllStudentMonthPayments(),
): MonthlyFeeRow[] {
  const rows = getMonthlyFeeRowsForStudent(studentId);
  const todayMonth = DEMO_TODAY_ISO.slice(0, 7);
  return rows.filter((r) => {
    if (r.monthKey > todayMonth) return false;
    return effectiveMonthStatus(r, studentId, session) !== "PAID";
  });
}

export function previewPayBundle(
  studentId: string,
  cadence: PayCadence,
  session = readAllStudentMonthPayments(),
): { rows: MonthlyFeeRow[]; totalINR: number } {
  const unpaid = unpaidMonthRowsInOrder(studentId, session);
  const slice = unpaid.slice(0, cadence);
  const totalINR = slice.reduce((s, r) => s + r.amountINR, 0);
  return { rows: slice, totalINR };
}

export function outstandingINRForStudent(
  studentId: string,
  session = readAllStudentMonthPayments(),
): number {
  const { totalINR } = previewPayBundle(studentId, 12, session);
  return totalINR;
}

export function parentFeesTotalOutstanding(
  session = readAllStudentMonthPayments(),
): number {
  return demoParent.children.reduce(
    (s, c) => s + outstandingINRForStudent(c.id, session),
    0,
  );
}

export function nextDueHintFromRows(
  studentId: string,
  session = readAllStudentMonthPayments(),
): string {
  const unpaid = unpaidMonthRowsInOrder(studentId, session);
  const first = unpaid[0];
  if (!first) return "All caught up";
  return `Next: ${first.label}`;
}

export function buildReceiptText(params: {
  schoolName: string;
  parentName: string;
  studentName: string;
  classLabel: string;
  receiptNo: string;
  paidOn: string;
  months: Array<{ label: string; monthKey: string; amountINR: number }>;
  totalINR: number;
  cadenceLabel: string;
}): string {
  const lines = params.months
    .map(
      (m) =>
        `  ${m.monthKey}  ${m.label.padEnd(12, " ")}  INR ${formatINR(m.amountINR)}`,
    )
    .join("\n");
  return [
    "GURUKULL — FEE RECEIPT (DEMO)",
    "==============================",
    `Receipt no.: ${params.receiptNo}`,
    `Date paid  : ${params.paidOn}`,
    `School     : ${params.schoolName}`,
    `Parent     : ${params.parentName}`,
    `Student    : ${params.studentName} (${params.classLabel})`,
    `Plan       : ${params.cadenceLabel}`,
    "",
    "Months covered:",
    lines,
    "",
    `TOTAL PAID : INR ${formatINR(params.totalINR)}`,
    "",
    "This document is generated for demo purposes only.",
  ].join("\n");
}
