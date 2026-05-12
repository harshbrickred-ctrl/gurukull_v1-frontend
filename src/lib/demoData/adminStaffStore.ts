import { appendAdminAudit } from "./adminAuditLog";
import { demoStaff } from "./adminFinanceStore";

export const ADMIN_STAFF_KEY = "gurukull_admin_staff_v1";

export type AdminStaffStatus = "ACTIVE" | "INACTIVE";

export type AdminStaff = {
  id: string;
  employeeId: string; // unique in this demo store
  fullName: string;
  role: string; // e.g. Accountant, Driver
  department: string; // e.g. Admin, Transport, Security
  email: string;
  phone: string;
  address?: string;
  monthlySalaryINR: number;
  /** Optional raw photo as a data URL (stored in local demo storage). */
  photoDataUrl?: string;
  status: AdminStaffStatus;
  updatedAtISO: string;
  createdAtISO: string;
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

function seedStaff(): AdminStaff[] {
  const t = nowISO();

  const fromPayroll = demoStaff.map((s, idx) => ({
    id: s.id,
    employeeId: `STF-${String(idx + 1).padStart(4, "0")}`,
    fullName: s.fullName,
    role: s.role,
    department:
      s.role === "Driver"
        ? "Transport"
        : s.role === "Housekeeping"
          ? "Facilities"
          : "Administration",
    email: `${s.fullName.toLowerCase().replaceAll(" ", ".")}@gurukull.school`,
    phone: `+91 97${String(20000000 + idx * 13791).slice(0, 8)}`,
    address: "Pune, Maharashtra (demo)",
    monthlySalaryINR: s.monthlySalaryINR,
    photoDataUrl: undefined,
    status: s.status,
    createdAtISO: t,
    updatedAtISO: t,
  }));

  // Add a few more roles to make filtering meaningful.
  const extra: Array<Omit<AdminStaff, "createdAtISO" | "updatedAtISO">> = [
    {
      id: makeId("stf"),
      employeeId: "STF-0010",
      fullName: "Mahesh Kulkarni",
      role: "Security guard",
      department: "Security",
      email: "mahesh.kulkarni@gurukull.school",
      phone: "+91 98989 11001",
      address: "Pune (demo)",
      monthlySalaryINR: 22_000,
      photoDataUrl: undefined,
      status: "ACTIVE",
    },
    {
      id: makeId("stf"),
      employeeId: "STF-0011",
      fullName: "Pooja Sharma",
      role: "Librarian",
      department: "Academics",
      email: "pooja.sharma@gurukull.school",
      phone: "+91 98100 22002",
      address: "Pune (demo)",
      monthlySalaryINR: 28_000,
      photoDataUrl: undefined,
      status: "ACTIVE",
    },
  ];

  return [
    ...fromPayroll,
    ...extra.map((x) => ({ ...x, createdAtISO: t, updatedAtISO: t })),
  ];
}

export function readAdminStaff(): AdminStaff[] {
  if (typeof window === "undefined") return [];
  const cur = safeArray<AdminStaff>(localStorage.getItem(ADMIN_STAFF_KEY));
  if (cur.length > 0) return cur;
  const seed = seedStaff();
  localStorage.setItem(ADMIN_STAFF_KEY, JSON.stringify(seed));
  return seed;
}

export function writeAdminStaff(next: AdminStaff[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_STAFF_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-admin-staff-update"));
}

export function upsertAdminStaff(
  staff: Omit<AdminStaff, "id" | "createdAtISO" | "updatedAtISO"> & { id?: string },
): AdminStaff {
  const cur = readAdminStaff();
  const t = nowISO();

  if (staff.id) {
    const prev = cur.find((x) => x.id === staff.id);
    const next = cur.map((x) =>
      x.id !== staff.id
        ? x
        : {
            ...x,
            ...staff,
            id: x.id,
            createdAtISO: x.createdAtISO,
            updatedAtISO: t,
          },
    );
    writeAdminStaff(next);
    if (prev) {
      const diff: Record<string, { from: string; to: string }> = {};
      const keys: Array<keyof AdminStaff> = [
        "employeeId",
        "fullName",
        "role",
        "department",
        "email",
        "phone",
        "address",
        "monthlySalaryINR",
        "photoDataUrl",
        "status",
      ];
      for (const k of keys) {
        if (k === "photoDataUrl") {
          const from = prev.photoDataUrl ? "present" : "";
          const to = (staff as any).photoDataUrl ? "present" : "";
          if (from !== to) diff[String(k)] = { from, to };
          continue;
        }
        const from = String((prev as any)[k] ?? "");
        const to = String((staff as any)[k] ?? "");
        if (from !== to) diff[String(k)] = { from, to };
      }
      appendAdminAudit({
        actor: "Principal (demo)",
        action: "UPDATE",
        entity: "STAFF",
        entityId: prev.id,
        summary: `Updated ${prev.fullName} (${prev.employeeId})`,
        diff: Object.keys(diff).length ? diff : undefined,
      });
    }
    return next.find((x) => x.id === staff.id)!;
  }

  const created: AdminStaff = {
    id: makeId("stf"),
    ...staff,
    createdAtISO: t,
    updatedAtISO: t,
  };
  writeAdminStaff([created, ...cur]);
  appendAdminAudit({
    actor: "Principal (demo)",
    action: "CREATE",
    entity: "STAFF",
    entityId: created.id,
    summary: `Created ${created.fullName} (${created.employeeId})`,
  });
  return created;
}

export function deleteAdminStaff(staffId: string): void {
  const cur = readAdminStaff();
  const prev = cur.find((x) => x.id === staffId);
  writeAdminStaff(cur.filter((x) => x.id !== staffId));
  if (prev) {
    appendAdminAudit({
      actor: "Principal (demo)",
      action: "DELETE",
      entity: "STAFF",
      entityId: prev.id,
      summary: `Deleted ${prev.fullName} (${prev.employeeId})`,
    });
  }
}

