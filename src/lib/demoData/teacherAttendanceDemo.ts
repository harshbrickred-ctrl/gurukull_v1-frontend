import { DEMO_TODAY_ISO } from "./parentPortal";

export const TEACHER_ATTENDANCE_KEY = "gurukull_teacher_attendance_v1";

export type AttendanceMark = "PRESENT" | "ABSENT" | "LATE";

/** classId -> dateISO -> studentId -> mark */
export type AttendanceStore = Record<
  string,
  Record<string, Record<string, AttendanceMark>>
>;

export function readAttendanceStore(): AttendanceStore {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(TEACHER_ATTENDANCE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as AttendanceStore;
    }
    return {};
  } catch {
    return {};
  }
}

export function writeAttendanceStore(next: AttendanceStore): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TEACHER_ATTENDANCE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-teacher-attendance-update"));
}

export function getMarksForClassDate(
  classId: string,
  dateISO: string,
  store: AttendanceStore = readAttendanceStore(),
): Record<string, AttendanceMark> {
  return store[classId]?.[dateISO] ?? {};
}

export function setMark(
  classId: string,
  dateISO: string,
  studentId: string,
  mark: AttendanceMark,
): void {
  const store = readAttendanceStore();
  const byClass = { ...(store[classId] ?? {}) };
  const byDate = { ...(byClass[dateISO] ?? {}) };
  byDate[studentId] = mark;
  byClass[dateISO] = byDate;
  store[classId] = byClass;
  writeAttendanceStore(store);
}

export function setBulkMarks(
  classId: string,
  dateISO: string,
  marks: Record<string, AttendanceMark>,
): void {
  const store = readAttendanceStore();
  const byClass = { ...(store[classId] ?? {}) };
  byClass[dateISO] = { ...marks };
  store[classId] = byClass;
  writeAttendanceStore(store);
}

export function formatDateLong(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function todayISO(): string {
  return DEMO_TODAY_ISO;
}

export function countMarks(marks: Record<string, AttendanceMark>): {
  present: number;
  absent: number;
  late: number;
  totalMarked: number;
} {
  let present = 0;
  let absent = 0;
  let late = 0;
  for (const m of Object.values(marks)) {
    if (m === "PRESENT") present++;
    if (m === "ABSENT") absent++;
    if (m === "LATE") late++;
  }
  const totalMarked = present + absent + late;
  return { present, absent, late, totalMarked };
}

