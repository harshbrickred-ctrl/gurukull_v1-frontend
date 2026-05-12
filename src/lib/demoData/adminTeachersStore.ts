import { appendAdminAudit } from "./adminAuditLog";
import { demoTeacher } from "./teacherPortalDemo";

export const ADMIN_TEACHERS_KEY = "gurukull_admin_teachers_v1";

export type AdminTeacherStatus = "ACTIVE" | "INACTIVE";

export type AdminTeacher = {
  id: string;
  employeeId: string; // unique in this demo store
  fullName: string;
  shortName: string;
  email: string;
  phone: string;
  subject: string;
  designation: string; // e.g. "TGT", "PRT", "PGT"
  address?: string;
  /** Optional raw photo as a data URL (stored in local demo storage). */
  photoDataUrl?: string;
  status: AdminTeacherStatus;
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

const SEED_TEACHERS: Array<
  Omit<AdminTeacher, "id" | "createdAtISO" | "updatedAtISO">
> = [
  {
    employeeId: "EMP-0001",
    fullName: demoTeacher.fullName,
    shortName: demoTeacher.shortName,
    email: demoTeacher.email,
    phone: "+91 98765 43210",
    subject: "English",
    designation: "TGT",
    address: "Gurukull Staff Quarters, Pune (demo)",
    photoDataUrl: undefined,
    status: "ACTIVE",
  },
  {
    employeeId: "EMP-0002",
    fullName: "Priya Nair",
    shortName: "Ms P",
    email: "priya.nair@gurukull.school",
    phone: "+91 98670 12345",
    subject: "Mathematics",
    designation: "TGT",
    address: "Kothrud, Pune (demo)",
    photoDataUrl: undefined,
    status: "ACTIVE",
  },
  {
    employeeId: "EMP-0003",
    fullName: "Anil Khanna",
    shortName: "Mr K",
    email: "anil.khanna@gurukull.school",
    phone: "+91 98900 55512",
    subject: "Science",
    designation: "TGT",
    address: "Aundh, Pune (demo)",
    photoDataUrl: undefined,
    status: "ACTIVE",
  },
  {
    employeeId: "EMP-0004",
    fullName: "Sneha Menon",
    shortName: "Ms S",
    email: "sneha.menon@gurukull.school",
    phone: "+91 98111 22009",
    subject: "Social Science",
    designation: "PRT",
    address: "Baner, Pune (demo)",
    photoDataUrl: undefined,
    status: "ACTIVE",
  },
  {
    employeeId: "EMP-0005",
    fullName: "Vikram Desai",
    shortName: "Mr V",
    email: "vikram.desai@gurukull.school",
    phone: "+91 98220 44771",
    subject: "Computer Science",
    designation: "PGT",
    address: "Wakad, Pune (demo)",
    photoDataUrl: undefined,
    status: "ACTIVE",
  },
  {
    employeeId: "EMP-0006",
    fullName: "Meera Joshi",
    shortName: "Ms M",
    email: "meera.joshi@gurukull.school",
    phone: "+91 98888 10101",
    subject: "Hindi",
    designation: "PRT",
    address: "Shivaji Nagar, Pune (demo)",
    photoDataUrl: undefined,
    status: "INACTIVE",
  },
];

function seedTeachers(): AdminTeacher[] {
  const t = nowISO();
  return SEED_TEACHERS.map((x) => ({
    id: makeId("tch"),
    ...x,
    createdAtISO: t,
    updatedAtISO: t,
  }));
}

export function readAdminTeachers(): AdminTeacher[] {
  if (typeof window === "undefined") return [];
  const cur = safeArray<AdminTeacher>(localStorage.getItem(ADMIN_TEACHERS_KEY));
  if (cur.length > 0) return cur;
  const seed = seedTeachers();
  localStorage.setItem(ADMIN_TEACHERS_KEY, JSON.stringify(seed));
  return seed;
}

export function writeAdminTeachers(next: AdminTeacher[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_TEACHERS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-admin-teachers-update"));
}

export function upsertAdminTeacher(
  teacher: Omit<AdminTeacher, "id" | "createdAtISO" | "updatedAtISO"> & { id?: string },
): AdminTeacher {
  const cur = readAdminTeachers();
  const t = nowISO();

  if (teacher.id) {
    const prev = cur.find((x) => x.id === teacher.id);
    const next = cur.map((x) =>
      x.id !== teacher.id
        ? x
        : {
            ...x,
            ...teacher,
            id: x.id,
            createdAtISO: x.createdAtISO,
            updatedAtISO: t,
          },
    );
    writeAdminTeachers(next);
    if (prev) {
      const diff: Record<string, { from: string; to: string }> = {};
      const keys: Array<keyof AdminTeacher> = [
        "employeeId",
        "fullName",
        "shortName",
        "email",
        "phone",
        "subject",
        "designation",
        "address",
        "photoDataUrl",
        "status",
      ];
      for (const k of keys) {
        if (k === "photoDataUrl") {
          const from = prev.photoDataUrl ? "present" : "";
          const to = (teacher as any).photoDataUrl ? "present" : "";
          if (from !== to) diff[String(k)] = { from, to };
          continue;
        }
        const from = String((prev as any)[k] ?? "");
        const to = String((teacher as any)[k] ?? "");
        if (from !== to) diff[String(k)] = { from, to };
      }
      appendAdminAudit({
        actor: "Principal (demo)",
        action: "UPDATE",
        entity: "TEACHER",
        entityId: prev.id,
        summary: `Updated ${prev.fullName} (${prev.employeeId})`,
        diff: Object.keys(diff).length ? diff : undefined,
      });
    }
    return next.find((x) => x.id === teacher.id)!;
  }

  const created: AdminTeacher = {
    id: makeId("tch"),
    ...teacher,
    createdAtISO: t,
    updatedAtISO: t,
  };
  writeAdminTeachers([created, ...cur]);
  appendAdminAudit({
    actor: "Principal (demo)",
    action: "CREATE",
    entity: "TEACHER",
    entityId: created.id,
    summary: `Created ${created.fullName} (${created.employeeId})`,
  });
  return created;
}

export function deleteAdminTeacher(teacherId: string): void {
  const cur = readAdminTeachers();
  const prev = cur.find((x) => x.id === teacherId);
  writeAdminTeachers(cur.filter((x) => x.id !== teacherId));
  if (prev) {
    appendAdminAudit({
      actor: "Principal (demo)",
      action: "DELETE",
      entity: "TEACHER",
      entityId: prev.id,
      summary: `Deleted ${prev.fullName} (${prev.employeeId})`,
    });
  }
}

