export const ADMIN_TEACHER_ATTENDANCE_KEY = "gurukull_admin_teacher_attendance_v1";

export type TeacherAttendanceMark = "PRESENT" | "ABSENT" | "LATE";

export type AdminTeacherAttendanceRow = {
  dateISO: string; // YYYY-MM-DD (local)
  teacherId: string;
  mark: TeacherAttendanceMark;
  updatedAtISO: string;
  source: "MANUAL" | "POS" | "MACHINE"; // demo placeholder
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

export function todayLocalISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function readAdminTeacherAttendance(): AdminTeacherAttendanceRow[] {
  if (typeof window === "undefined") return [];
  return safeArray<AdminTeacherAttendanceRow>(
    localStorage.getItem(ADMIN_TEACHER_ATTENDANCE_KEY),
  );
}

export function writeAdminTeacherAttendance(next: AdminTeacherAttendanceRow[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ADMIN_TEACHER_ATTENDANCE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-admin-teacher-attendance-update"));
}

export function readAttendanceForDate(dateISO: string): AdminTeacherAttendanceRow[] {
  return readAdminTeacherAttendance().filter((r) => r.dateISO === dateISO);
}

export function getTeacherMarkForDate(
  dateISO: string,
  teacherId: string,
): AdminTeacherAttendanceRow | undefined {
  return readAdminTeacherAttendance().find(
    (r) => r.dateISO === dateISO && r.teacherId === teacherId,
  );
}

export function upsertTeacherMarkForDate(args: {
  dateISO: string;
  teacherId: string;
  mark: TeacherAttendanceMark;
  source?: AdminTeacherAttendanceRow["source"];
}): AdminTeacherAttendanceRow {
  const cur = readAdminTeacherAttendance();
  const t = nowISO();
  const source = args.source ?? "MANUAL";

  const existing = cur.find((r) => r.dateISO === args.dateISO && r.teacherId === args.teacherId);
  if (existing) {
    const next = cur.map((r) =>
      r === existing
        ? {
            ...r,
            mark: args.mark,
            source,
            updatedAtISO: t,
          }
        : r,
    );
    writeAdminTeacherAttendance(next);
    return next.find((r) => r.dateISO === args.dateISO && r.teacherId === args.teacherId)!;
  }

  const created: AdminTeacherAttendanceRow = {
    dateISO: args.dateISO,
    teacherId: args.teacherId,
    mark: args.mark,
    source,
    updatedAtISO: t,
  };
  writeAdminTeacherAttendance([created, ...cur].slice(0, 5000));
  return created;
}

export function clearTeacherMarkForDate(dateISO: string, teacherId: string): void {
  const cur = readAdminTeacherAttendance();
  writeAdminTeacherAttendance(cur.filter((r) => !(r.dateISO === dateISO && r.teacherId === teacherId)));
}

