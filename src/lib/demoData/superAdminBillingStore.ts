import { readSuperAdminSchools } from "./superAdminSchoolsStore";

export const SUPER_ADMIN_BILLING_EVENT = "gurukull-super-admin-billing-update";

export const SUPER_ADMIN_PLANS_KEY = "gurukull_super_admin_billing_plans_v1";
export const SUPER_ADMIN_PAYMENTS_KEY = "gurukull_super_admin_billing_payments_v1";
export const SUPER_ADMIN_INVOICES_KEY = "gurukull_super_admin_billing_invoices_v1";

export type BillingInterval = "MONTHLY" | "YEARLY";

export type SaaSPlan = {
  id: string;
  code: string;
  name: string;
  description: string;
  interval: BillingInterval;
  basePriceINR: number;
  perStudentINR: number;
  gstPercent: number;
  trialDays: number;
  studentCap: number | null;
  active: boolean;
  createdAtISO: string;
  updatedAtISO: string;
};

export type PaymentMethod = "UPI" | "CARD" | "NETBANKING" | "RAZORPAY" | "OTHER";

export type PaymentStatus = "SUCCEEDED" | "PENDING" | "FAILED";

export type SaaSPayment = {
  id: string;
  schoolId: string;
  schoolName: string;
  amountINR: number;
  method: PaymentMethod;
  status: PaymentStatus;
  atISO: string;
  invoiceId: string | null;
  planCode: string;
  gatewayRef: string;
  note: string;
};

export type InvoiceStatus = "DRAFT" | "ISSUED" | "PAID" | "OVERDUE" | "VOID";

export type SaaSInvoice = {
  id: string;
  schoolId: string;
  schoolName: string;
  planCode: string;
  periodLabel: string;
  subtotalINR: number;
  gstINR: number;
  totalINR: number;
  status: InvoiceStatus;
  issuedAtISO: string | null;
  dueAtISO: string;
  paidAtISO: string | null;
  gstin: string;
};

function nowISO(): string {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `${prefix}_${crypto.randomUUID()}`
    : `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function safeRead<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function safeWrite<T>(key: string, rows: T[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(rows));
  dispatchBilling();
}

function dispatchBilling(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SUPER_ADMIN_BILLING_EVENT));
}

/* ---------- Plans ---------- */

export function seedSaaSPlans(): void {
  if (typeof window === "undefined") return;
  if (safeRead<SaaSPlan>(SUPER_ADMIN_PLANS_KEY).length > 0) return;
  const now = nowISO();
  const plans: SaaSPlan[] = [
    {
      id: makeId("plan"),
      code: "TRIAL",
      name: "Trial",
      description: "Limited-time evaluation for onboarding schools.",
      interval: "MONTHLY",
      basePriceINR: 0,
      perStudentINR: 15,
      gstPercent: 18,
      trialDays: 14,
      studentCap: 120,
      active: true,
      createdAtISO: now,
      updatedAtISO: now,
    },
    {
      id: makeId("plan"),
      code: "BASIC",
      name: "Basic",
      description: "Core ERP for smaller schools.",
      interval: "MONTHLY",
      basePriceINR: 3999,
      perStudentINR: 55,
      gstPercent: 18,
      trialDays: 0,
      studentCap: 500,
      active: true,
      createdAtISO: now,
      updatedAtISO: now,
    },
    {
      id: makeId("plan"),
      code: "PRO",
      name: "Pro",
      description: "Advanced modules and higher limits.",
      interval: "MONTHLY",
      basePriceINR: 8999,
      perStudentINR: 45,
      gstPercent: 18,
      trialDays: 0,
      studentCap: 2500,
      active: true,
      createdAtISO: now,
      updatedAtISO: now,
    },
    {
      id: makeId("plan"),
      code: "ENTERPRISE",
      name: "Enterprise",
      description: "Custom SLA, dedicated support, unlimited scale.",
      interval: "YEARLY",
      basePriceINR: 249999,
      perStudentINR: 35,
      gstPercent: 18,
      trialDays: 0,
      studentCap: null,
      active: true,
      createdAtISO: now,
      updatedAtISO: now,
    },
  ];
  safeWrite(SUPER_ADMIN_PLANS_KEY, plans);
}

export function readSaaSPlans(): SaaSPlan[] {
  seedSaaSPlans();
  return safeRead<SaaSPlan>(SUPER_ADMIN_PLANS_KEY).sort((a, b) => a.name.localeCompare(b.name));
}

export function upsertSaaSPlan(next: SaaSPlan): void {
  const all = readSaaSPlans();
  const now = nowISO();
  const row = { ...next, updatedAtISO: now };
  const idx = all.findIndex((p) => p.id === row.id);
  const out = idx >= 0 ? all.map((p) => (p.id === row.id ? row : p)) : [row, ...all];
  safeWrite(SUPER_ADMIN_PLANS_KEY, out);
}

export function createSaaSPlanDraft(): SaaSPlan {
  const now = nowISO();
  return {
    id: makeId("plan"),
    code: "CUSTOM",
    name: "",
    description: "",
    interval: "MONTHLY",
    basePriceINR: 0,
    perStudentINR: 0,
    gstPercent: 18,
    trialDays: 0,
    studentCap: 500,
    active: true,
    createdAtISO: now,
    updatedAtISO: now,
  };
}

/* ---------- Payments ---------- */

export function seedSaaSPayments(): void {
  if (typeof window === "undefined") return;
  if (safeRead<SaaSPayment>(SUPER_ADMIN_PAYMENTS_KEY).length > 0) return;
  const schools = readSuperAdminSchools();
  const now = Date.now();
  const rows: SaaSPayment[] = [];

  const methods: PaymentMethod[] = ["UPI", "CARD", "RAZORPAY"];
  const statuses: PaymentStatus[] = ["SUCCEEDED", "PENDING", "FAILED"];

  schools.forEach((s, i) => {
    for (let k = 0; k < 2; k++) {
      rows.push({
        id: makeId("pay"),
        schoolId: s.id,
        schoolName: s.schoolName,
        amountINR: 12000 + i * 1500 + k * 800,
        method: methods[(i + k) % methods.length],
        status: statuses[(i + k) % statuses.length],
        atISO: new Date(now - (i + k + 1) * 86400000 * 3).toISOString(),
        invoiceId: k === 0 ? `inv_${s.id.slice(-6)}` : null,
        planCode: s.planCode,
        gatewayRef: `rzp_${makeId("ref").slice(-10)}`,
        note: k === 0 ? "Subscription renewal" : "Add-on storage",
      });
    }
  });

  safeWrite(SUPER_ADMIN_PAYMENTS_KEY, rows);
}

export function readSaaSPayments(): SaaSPayment[] {
  seedSaaSPayments();
  return safeRead<SaaSPayment>(SUPER_ADMIN_PAYMENTS_KEY).sort(
    (a, b) => Date.parse(b.atISO) - Date.parse(a.atISO),
  );
}

export function upsertSaaSPayment(next: SaaSPayment): void {
  const all = readSaaSPayments();
  const idx = all.findIndex((p) => p.id === next.id);
  const out = idx >= 0 ? all.map((p) => (p.id === next.id ? next : p)) : [next, ...all];
  safeWrite(SUPER_ADMIN_PAYMENTS_KEY, out);
}

export function markPaymentStatus(id: string, status: PaymentStatus): void {
  const all = readSaaSPayments();
  safeWrite(
    SUPER_ADMIN_PAYMENTS_KEY,
    all.map((p) => (p.id === id ? { ...p, status } : p)),
  );
}

/* ---------- Invoices ---------- */

export function seedSaaSInvoices(): void {
  if (typeof window === "undefined") return;
  if (safeRead<SaaSInvoice>(SUPER_ADMIN_INVOICES_KEY).length > 0) return;
  const schools = readSuperAdminSchools();
  const rows: SaaSInvoice[] = [];
  const due = new Date();
  due.setDate(due.getDate() + 10);

  schools.forEach((s, i) => {
    const base = 8000 + i * 2000;
    const gst = Math.round(base * 0.18);
    const total = base + gst;
    const status: InvoiceStatus = s.status === "ACTIVE" ? (i % 3 === 0 ? "PAID" : "ISSUED") : "DRAFT";
    rows.push({
      id: makeId("inv"),
      schoolId: s.id,
      schoolName: s.schoolName,
      planCode: s.planCode,
      periodLabel: "May 2026",
      subtotalINR: base,
      gstINR: gst,
      totalINR: total,
      status,
      issuedAtISO: status === "DRAFT" ? null : new Date().toISOString(),
      dueAtISO: due.toISOString().slice(0, 10),
      paidAtISO: status === "PAID" ? new Date().toISOString() : null,
      gstin: "29AAAAA0000A1Z5",
    });
  });

  safeWrite(SUPER_ADMIN_INVOICES_KEY, rows);
}

export function readSaaSInvoices(): SaaSInvoice[] {
  seedSaaSInvoices();
  return safeRead<SaaSInvoice>(SUPER_ADMIN_INVOICES_KEY).sort((a, b) =>
    (b.issuedAtISO ?? "").localeCompare(a.issuedAtISO ?? ""),
  );
}

export function upsertSaaSInvoice(next: SaaSInvoice): void {
  const all = readSaaSInvoices();
  const idx = all.findIndex((x) => x.id === next.id);
  const out = idx >= 0 ? all.map((x) => (x.id === next.id ? next : x)) : [next, ...all];
  safeWrite(SUPER_ADMIN_INVOICES_KEY, out);
}

export function createInvoiceForSchool(
  schoolId: string,
  planCode: string,
  subtotalINR: number,
  gstPercent: number,
): SaaSInvoice {
  const schools = readSuperAdminSchools();
  const school = schools.find((s) => s.id === schoolId);
  const gst = Math.round(subtotalINR * (gstPercent / 100));
  const total = subtotalINR + gst;
  const due = new Date();
  due.setDate(due.getDate() + 14);
  return {
    id: makeId("inv"),
    schoolId,
    schoolName: school?.schoolName ?? "Unknown",
    planCode,
    periodLabel: new Date().toLocaleString("en-IN", { month: "short", year: "numeric" }),
    subtotalINR,
    gstINR: gst,
    totalINR: total,
    status: "ISSUED",
    issuedAtISO: nowISO(),
    dueAtISO: due.toISOString().slice(0, 10),
    paidAtISO: null,
    gstin: "29AAAAA0000A1Z5",
  };
}

export function markInvoicePaid(id: string): void {
  const all = readSaaSInvoices();
  const now = nowISO();
  safeWrite(
    SUPER_ADMIN_INVOICES_KEY,
    all.map((inv) =>
      inv.id === id ? { ...inv, status: "PAID" as const, paidAtISO: now } : inv,
    ),
  );
}

export function billingSummary(): {
  mrrEstimateINR: number;
  pendingINR: number;
  failedCount: number;
  overdueInvoices: number;
} {
  const payments = readSaaSPayments();
  const invoices = readSaaSInvoices();
  const pending = payments
    .filter((p) => p.status === "PENDING")
    .reduce((s, p) => s + p.amountINR, 0);
  const failed = payments.filter((p) => p.status === "FAILED").length;
  const overdue = invoices.filter((i) => i.status === "ISSUED" || i.status === "OVERDUE").length;
  const schools = readSuperAdminSchools();
  const mrr = schools
    .filter((s) => s.status === "ACTIVE")
    .reduce((sum, s) => {
      const map: Record<string, number> = { TRIAL: 0, BASIC: 3999, PRO: 8999, ENTERPRISE: 20833 };
      return sum + (map[s.planCode] ?? 0);
    }, 0);
  return { mrrEstimateINR: mrr, pendingINR: pending, failedCount: failed, overdueInvoices: overdue };
}
