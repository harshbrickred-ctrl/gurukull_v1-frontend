import { DEMO_TODAY_ISO } from "./parentPortal";
import { demoTeacher } from "./teacherPortalDemo";

export const TEACHER_LEAVE_REQUESTS_KEY = "gurukull_teacher_leave_requests_v1";

export type DemoLeaveAttachment = {
  fileName: string;
  sizeBytes: number;
};

export type DemoTeacherLeaveRequest = {
  id: string;
  teacherId: string;
  teacherName: string;
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
  reason: string;
  attachment?: DemoLeaveAttachment;
  submittedAtISO: string;
  status: "SUBMITTED" | "APPROVED" | "DECLINED";
  adminNote?: string;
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

export function readTeacherLeaveRequests(): DemoTeacherLeaveRequest[] {
  if (typeof window === "undefined") return [];
  return safeArray<DemoTeacherLeaveRequest>(
    localStorage.getItem(TEACHER_LEAVE_REQUESTS_KEY),
  );
}

export function writeTeacherLeaveRequests(next: DemoTeacherLeaveRequest[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TEACHER_LEAVE_REQUESTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-teacher-leave-update"));
}

export function addTeacherLeaveRequest(
  input: Omit<
    DemoTeacherLeaveRequest,
    "id" | "teacherId" | "teacherName" | "submittedAtISO" | "status"
  >,
): DemoTeacherLeaveRequest {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `tleave_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const req: DemoTeacherLeaveRequest = {
    ...input,
    id,
    teacherId: demoTeacher.id,
    teacherName: demoTeacher.fullName,
    submittedAtISO: new Date().toISOString(),
    status: "SUBMITTED",
  };
  const cur = readTeacherLeaveRequests();
  writeTeacherLeaveRequests([req, ...cur]);
  return req;
}

export function approveTeacherLeaveRequest(id: string, note?: string): void {
  const cur = readTeacherLeaveRequests();
  writeTeacherLeaveRequests(
    cur.map((r) =>
      r.id !== id
        ? r
        : { ...r, status: "APPROVED", adminNote: note?.trim() || undefined },
    ),
  );
}

export function declineTeacherLeaveRequest(id: string, note?: string): void {
  const cur = readTeacherLeaveRequests();
  writeTeacherLeaveRequests(
    cur.map((r) =>
      r.id !== id
        ? r
        : { ...r, status: "DECLINED", adminNote: note?.trim() || undefined },
    ),
  );
}

export function todayISO(): string {
  return DEMO_TODAY_ISO;
}

export function formatDateLong(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

