import { demoTeacher } from "./teacherPortalDemo";

export const TEACHER_ADMIN_MEETINGS_KEY = "gurukull_teacher_admin_meetings_v1";

export type TeacherAdminMeetingStatus = "REQUESTED" | "APPROVED" | "DECLINED";

export type TeacherAdminMeetingMode = "In-person" | "Phone" | "Video";

export type TeacherAdminMeetingRequest = {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherShort: string;
  teacherEmployeeId?: string;
  purpose: string;
  submittedAtISO: string;
  status: TeacherAdminMeetingStatus;
  /** Optional teacher preference; admin decides final. */
  preferredDateISO?: string;
  /** Set by admin when approving */
  scheduledDateISO?: string;
  scheduledTimeHHMM?: string;
  mode?: TeacherAdminMeetingMode;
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

function nowISO(): string {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `${prefix}_${crypto.randomUUID()}`
    : `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function readTeacherAdminMeetingRequests(): TeacherAdminMeetingRequest[] {
  if (typeof window === "undefined") return [];
  const cur = safeArray<TeacherAdminMeetingRequest>(
    localStorage.getItem(TEACHER_ADMIN_MEETINGS_KEY),
  );
  if (cur.length > 0) return cur;

  // Seed a couple of requests
  const t = nowISO();
  const seed: TeacherAdminMeetingRequest[] = [
    {
      id: makeId("tadm"),
      teacherId: demoTeacher.id,
      teacherName: demoTeacher.fullName,
      teacherShort: demoTeacher.shortName,
      purpose: "Discuss term plan and resource requirements for Class 8.",
      preferredDateISO: t.slice(0, 10),
      submittedAtISO: t,
      status: "REQUESTED",
    },
  ];
  localStorage.setItem(TEACHER_ADMIN_MEETINGS_KEY, JSON.stringify(seed));
  return seed;
}

export function writeTeacherAdminMeetingRequests(next: TeacherAdminMeetingRequest[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TEACHER_ADMIN_MEETINGS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-admin-meetings-update"));
}

export function createTeacherAdminMeetingRequest(args: {
  purpose: string;
  preferredDateISO?: string;
}): TeacherAdminMeetingRequest {
  const cur = readTeacherAdminMeetingRequests();
  const created: TeacherAdminMeetingRequest = {
    id: makeId("tadm"),
    teacherId: demoTeacher.id,
    teacherName: demoTeacher.fullName,
    teacherShort: demoTeacher.shortName,
    purpose: args.purpose.trim(),
    preferredDateISO: args.preferredDateISO?.trim() || undefined,
    submittedAtISO: nowISO(),
    status: "REQUESTED",
  };
  writeTeacherAdminMeetingRequests([created, ...cur].slice(0, 500));
  return created;
}

export function approveTeacherAdminMeetingRequest(
  requestId: string,
  args: {
    scheduledDateISO: string;
    scheduledTimeHHMM: string;
    mode: TeacherAdminMeetingMode;
    adminNote?: string;
  },
): void {
  const cur = readTeacherAdminMeetingRequests();
  const next = cur.map((r) =>
    r.id !== requestId
      ? r
      : {
          ...r,
          status: "APPROVED" as const,
          scheduledDateISO: args.scheduledDateISO,
          scheduledTimeHHMM: args.scheduledTimeHHMM,
          mode: args.mode,
          adminNote: args.adminNote?.trim() || undefined,
        },
  );
  writeTeacherAdminMeetingRequests(next);
}

export function declineTeacherAdminMeetingRequest(requestId: string, note?: string): void {
  const cur = readTeacherAdminMeetingRequests();
  const next = cur.map((r) =>
    r.id !== requestId
      ? r
      : {
          ...r,
          status: "DECLINED" as const,
          adminNote: note?.trim() || undefined,
        },
  );
  writeTeacherAdminMeetingRequests(next);
}

export function minAdminScheduleDateISO(): string {
  // Tomorrow (local) as earliest
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

