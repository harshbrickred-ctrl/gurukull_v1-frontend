import { demoParent } from "./parentPortal";
import { getRosterForClass } from "./teacherPortalDemo";
import { appendAdminAudit } from "./adminAuditLog";

export const ADMIN_STUDENTS_KEY = "gurukull_admin_students_v1";

export type AdminStudentStatus = "ACTIVE" | "INACTIVE";

export type AdminStudent = {
  id: string;
  admissionNo: string;
  fullName: string;
  /** Optional raw photo as a data URL (stored in local demo storage). */
  photoDataUrl?: string;
  classLabel: string;
  sectionLabel: string;
  rollNo: string;
  guardianName: string;
  guardianPhone: string;
  address?: string;
  status: AdminStudentStatus;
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

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function seedStudents(): AdminStudent[] {
  const t = nowISO();
  const parent = demoParent;

  const fromParent = parent.children.map((c) => ({
    id: c.id,
    admissionNo: c.admissionNo,
    fullName: c.fullName,
    photoDataUrl: undefined,
    classLabel: c.classLabel,
    sectionLabel: c.sectionLabel,
    rollNo: c.rollNo,
    guardianName: parent.fullName,
    guardianPhone: parent.phone,
    address: parent.address,
    status: "ACTIVE" as const,
    createdAtISO: t,
    updatedAtISO: t,
  }));

  // Add more roster students for cls_8B to make list meaningful.
  const roster8B = getRosterForClass("cls_8B");
  const extra8B = roster8B
    .filter((r) => !fromParent.some((p) => p.fullName === r.fullName))
    .slice(0, 28)
    .map((r, idx) => {
      const roll = r.rollNo;
      const admissionNo = `GKS-2022-8B-${pad2(idx + 1)}`;
      return {
        id: makeId("stu"),
        admissionNo,
        fullName: r.fullName,
        photoDataUrl: undefined,
        classLabel: "Class 8",
        sectionLabel: "B",
        rollNo: roll,
        guardianName: `Guardian of ${r.fullName.split(" ")[0]}`,
        guardianPhone: `+91 98${pad2(idx)}${pad2(40 + idx)} ${pad2(10 + idx)}${pad2(20 + idx)}${pad2(30 + idx)}`,
        address: "Gurukull Nagar, Pune (demo)",
        status: "ACTIVE" as const,
        createdAtISO: t,
        updatedAtISO: t,
      };
    });

  return [...fromParent, ...extra8B];
}

export function readAdminStudents(): AdminStudent[] {
  if (typeof window === "undefined") return [];
  const cur = safeArray<AdminStudent>(localStorage.getItem(ADMIN_STUDENTS_KEY));
  if (cur.length > 0) return cur;
  const seed = seedStudents();
  localStorage.setItem(ADMIN_STUDENTS_KEY, JSON.stringify(seed));
  return seed;
}

export function writeAdminStudents(next: AdminStudent[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_STUDENTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-admin-students-update"));
}

export function upsertAdminStudent(
  student: Omit<AdminStudent, "id" | "createdAtISO" | "updatedAtISO"> & { id?: string },
): AdminStudent {
  const cur = readAdminStudents();
  const t = nowISO();

  if (student.id) {
    const prev = cur.find((s) => s.id === student.id);
    const next = cur.map((s) =>
      s.id !== student.id
        ? s
        : {
            ...s,
            ...student,
            id: s.id,
            createdAtISO: s.createdAtISO,
            updatedAtISO: t,
          },
    );
    writeAdminStudents(next);
    if (prev) {
      const diff: Record<string, { from: string; to: string }> = {};
      const keys: Array<keyof AdminStudent> = [
        "admissionNo",
        "fullName",
        "photoDataUrl",
        "classLabel",
        "sectionLabel",
        "rollNo",
        "guardianName",
        "guardianPhone",
        "address",
        "status",
      ];
      for (const k of keys) {
        if (k === "photoDataUrl") {
          const from = prev.photoDataUrl ? "present" : "";
          const to = (student as any).photoDataUrl ? "present" : "";
          if (from !== to) diff[String(k)] = { from, to };
          continue;
        }
        const from = String((prev as any)[k] ?? "");
        const to = String((student as any)[k] ?? "");
        if (from !== to) diff[String(k)] = { from, to };
      }
      appendAdminAudit({
        actor: "Principal (demo)",
        action: "UPDATE",
        entity: "STUDENT",
        entityId: prev.id,
        summary: `Updated ${prev.fullName} (${prev.admissionNo})`,
        diff: Object.keys(diff).length ? diff : undefined,
      });
    }
    return next.find((s) => s.id === student.id)!;
  }

  const created: AdminStudent = {
    id: makeId("stu"),
    ...student,
    createdAtISO: t,
    updatedAtISO: t,
  };
  writeAdminStudents([created, ...cur]);
  appendAdminAudit({
    actor: "Principal (demo)",
    action: "CREATE",
    entity: "STUDENT",
    entityId: created.id,
    summary: `Created ${created.fullName} (${created.admissionNo})`,
  });
  return created;
}

export function deleteAdminStudent(studentId: string): void {
  const cur = readAdminStudents();
  const prev = cur.find((s) => s.id === studentId);
  writeAdminStudents(cur.filter((s) => s.id !== studentId));
  if (prev) {
    appendAdminAudit({
      actor: "Principal (demo)",
      action: "DELETE",
      entity: "STUDENT",
      entityId: prev.id,
      summary: `Deleted ${prev.fullName} (${prev.admissionNo})`,
    });
  }
}

