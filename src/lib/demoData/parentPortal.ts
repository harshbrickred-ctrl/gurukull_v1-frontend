export type DemoStudent = {
  id: string;
  fullName: string;
  /** Age as of demo “current” school year (illustrative). */
  ageYears: number;
  classLabel: string;
  sectionLabel: string;
  rollNo: string;
  admissionNo: string;
  /** Stable face portrait for ID-style display (Pravatar). */
  photoUrl: string;
  /** School-held demographic (read-only in student portal demo). */
  dateOfBirthISO?: string;
  bloodGroup?: string;
};

export type FeeStatus = "PAID" | "DUE" | "OVERDUE";

export type DemoFeeInvoice = {
  id: string;
  invoiceNo: string;
  studentId: string;
  termLabel: string;
  academicYear: string;
  issuedOn: string; // ISO date
  dueOn: string; // ISO date
  status: FeeStatus;
  lineItems: Array<{ label: string; amountINR: number }>;
  lateFeeINR?: number;
  paidOn?: string; // ISO date
  receiptNo?: string;
  paymentMethod?: "UPI" | "Card" | "NetBanking" | "Cash";
};

export type DemoParentProfile = {
  id: string;
  /** Guardian name as registered with the school. */
  fullName: string;
  phone: string;
  email: string;
  /** For emergency / medical records held by the school. */
  bloodGroup: string;
  /** Full correspondence address (multiline ok). */
  address: string;
  schoolName: string;
  children: DemoStudent[];
};

export const demoParent: DemoParentProfile = {
  id: "parent_001",
  fullName: "Rohan Sharma",
  phone: "+91 98765 43210",
  email: "rohan.sharma@gurukull.school",
  bloodGroup: "O+",
  address:
    "402, Serenity Towers, Baner Road\nPune, Maharashtra 411045",
  schoolName: "Gurukull Public School, Pune",
  children: [
    {
      id: "stu_001",
      fullName: "Aanya Sharma",
      ageYears: 14,
      classLabel: "Class 8",
      sectionLabel: "B",
      rollNo: "24",
      admissionNo: "GKS-2021-0842",
      photoUrl: "https://i.pravatar.cc/400?img=45",
      dateOfBirthISO: "2011-08-22",
      bloodGroup: "B+",
    },
    {
      id: "stu_002",
      fullName: "Vihaan Sharma",
      ageYears: 10,
      classLabel: "Class 5",
      sectionLabel: "A",
      rollNo: "11",
      admissionNo: "GKS-2023-0197",
      photoUrl: "https://i.pravatar.cc/400?img=33",
      dateOfBirthISO: "2015-11-04",
      bloodGroup: "O+",
    },
    {
      id: "stu_003",
      fullName: "Myra Sharma",
      ageYears: 12,
      classLabel: "Class 6",
      sectionLabel: "C",
      rollNo: "18",
      admissionNo: "GKS-2022-0511",
      photoUrl: "https://i.pravatar.cc/400?img=44",
      dateOfBirthISO: "2013-05-17",
      bloodGroup: "A+",
    },
  ],
};

export const demoFeeInvoices: DemoFeeInvoice[] = [
  {
    id: "inv_1001",
    invoiceNo: "GKS/2026/Q1/00841",
    studentId: "stu_001",
    termLabel: "Quarter 1",
    academicYear: "2026–27",
    issuedOn: "2026-04-10",
    dueOn: "2026-04-25",
    status: "PAID",
    lineItems: [
      { label: "Tuition fee", amountINR: 9000 },
      { label: "Computer lab", amountINR: 1200 },
      { label: "Activity fee", amountINR: 1800 },
    ],
    paidOn: "2026-04-18",
    receiptNo: "RCPT-2026-0418-1182",
    paymentMethod: "UPI",
  },
  {
    id: "inv_1002",
    invoiceNo: "GKS/2026/Q2/01102",
    studentId: "stu_002",
    termLabel: "Quarter 2",
    academicYear: "2026–27",
    issuedOn: "2026-06-05",
    dueOn: "2026-06-20",
    status: "DUE",
    lineItems: [
      { label: "Tuition fee", amountINR: 3200 },
      { label: "Transport", amountINR: 1000 },
    ],
  },
  {
    id: "inv_1003",
    invoiceNo: "GKS/2025/ANNUAL/00312",
    studentId: "stu_001",
    termLabel: "Annual",
    academicYear: "2025–26",
    issuedOn: "2025-12-01",
    dueOn: "2025-12-10",
    status: "OVERDUE",
    lineItems: [
      { label: "Exam fee", amountINR: 650 },
      { label: "Library", amountINR: 350 },
    ],
    lateFeeINR: 200,
  },
];

export function formatINR(amount: number): string {
  return amount.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export function invoiceTotalINR(invoice: DemoFeeInvoice): number {
  const itemsTotal = invoice.lineItems.reduce((sum, li) => sum + li.amountINR, 0);
  return itemsTotal + (invoice.lateFeeINR ?? 0);
}

export function findStudent(studentId: string): DemoStudent | undefined {
  return demoParent.children.find((c) => c.id === studentId);
}

/** Logged-in student for the Student portal demo (same `stu_001` dataset as parent attendance). */
export function demoStudentPortalSelf(): DemoStudent {
  const s = demoParent.children.find((c) => c.id === "stu_001");
  if (!s) throw new Error("Demo student stu_001 missing");
  return s;
}

/** Read-only profile bundle for the student portal (demo: one household + school). */
export function getStudentPortalReadOnlyProfile(): {
  student: DemoStudent;
  schoolName: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  correspondenceAddress: string;
} {
  const student = demoStudentPortalSelf();
  return {
    student,
    schoolName: demoParent.schoolName,
    guardianName: demoParent.fullName,
    guardianPhone: demoParent.phone,
    guardianEmail: demoParent.email,
    correspondenceAddress: demoParent.address,
  };
}

export function findInvoice(invoiceId: string): DemoFeeInvoice | undefined {
  return demoFeeInvoices.find((i) => i.id === invoiceId);
}

/** Invoices for parent fees table (newest issued first). */
export function feesTableSortedInvoices(): DemoFeeInvoice[] {
  return [...demoFeeInvoices].sort((a, b) => b.issuedOn.localeCompare(a.issuedOn));
}

/** Demo “today” for relative due-date copy (aligned with user_info). */
export const DEMO_TODAY_ISO = "2026-05-01";

export function formatInvoiceDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function invoiceDueHint(dueOnISO: string, todayISO = DEMO_TODAY_ISO): string {
  const due = new Date(`${dueOnISO}T12:00:00`).getTime();
  const today = new Date(`${todayISO}T12:00:00`).getTime();
  const days = Math.round((due - today) / 86400000);
  if (days < 0) return `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} overdue`;
  if (days === 0) return "Due today";
  return `Due in ${days} day${days === 1 ? "" : "s"}`;
}

export type DemoAnnouncementItem = {
  id: string;
  title: string;
  summary: string;
  postedOn: string;
  unread: boolean;
};

export const demoAnnouncementsList: DemoAnnouncementItem[] = [
  {
    id: "ann_01",
    title: "Parent–teacher meeting",
    summary:
      "Semester review PTM is scheduled for Saturday at 10:00 AM in the senior block.",
    postedOn: "2026-04-28",
    unread: true,
  },
  {
    id: "ann_02",
    title: "Winter uniform reminder",
    summary:
      "Students should switch to winter uniform from next Monday. Please label all garments.",
    postedOn: "2026-04-22",
    unread: true,
  },
  {
    id: "ann_03",
    title: "Fee payment window",
    summary:
      "Quarter 2 fee payments are open until 20 June. Pay online from the parent portal.",
    postedOn: "2026-04-18",
    unread: true,
  },
  {
    id: "ann_04",
    title: "Sports day — save the date",
    summary:
      "Annual sports day will be held on 15 May. Volunteer sign-up opens next week.",
    postedOn: "2026-04-10",
    unread: false,
  },
];

export const demoUnreadAnnouncementCount = demoAnnouncementsList.filter(
  (a) => a.unread,
).length;

export type DemoFeesDueRollup = {
  totalINR: number;
  hint: string;
  unpaidInvoiceCount: number;
};

/**
 * Outstanding totals from static data. Pass `sessionPaidIds` from client
 * (localStorage) to exclude demo-completed payments.
 */
export function demoFeesDueRollup(
  sessionPaidIds: ReadonlySet<string> = new Set(),
): DemoFeesDueRollup {
  const unpaid = demoFeeInvoices.filter((inv) => {
    if (inv.status === "PAID") return false;
    if (sessionPaidIds.has(inv.id)) return false;
    return true;
  });
  const totalINR = unpaid.reduce((s, inv) => s + invoiceTotalINR(inv), 0);
  const sorted = [...unpaid].sort((a, b) => a.dueOn.localeCompare(b.dueOn));
  const next = sorted[0];
  const hint = next ? invoiceDueHint(next.dueOn) : "All caught up";
  return {
    totalINR,
    hint,
    unpaidInvoiceCount: unpaid.length,
  };
}

export type { DemoAttendanceRow } from "./parentAttendanceCalendar";
export {
  demoAttendanceAveragePercent,
  getDemoAttendanceRows,
} from "./parentAttendanceCalendar";
