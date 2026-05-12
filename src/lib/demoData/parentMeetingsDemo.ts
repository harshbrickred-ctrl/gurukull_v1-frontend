import { DEMO_TODAY_ISO, demoParent } from "./parentPortal";

export const MEETING_REQUESTS_KEY = "gurukull_meeting_requests_v1";

export type DemoMeetingRequest = {
  id: string;
  studentId: string;
  teacherNameShort: string;
  reason: string;
  submittedAtISO: string;
  status: "REQUESTED" | "APPROVED" | "DECLINED";
  /** Set by teacher on approval. */
  scheduledDate?: string; // YYYY-MM-DD
  scheduledTimeHHMM?: string; // HH:MM (24h)
  mode?: "In-person" | "Phone" | "Video";
  teacherNote?: string;
};

export function parseISODate(iso: string): Date {
  return new Date(`${iso}T12:00:00`);
}

export function formatDateLong(iso: string): string {
  return parseISODate(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function defaultTeacherShortForStudent(studentId: string): string {
  // Demo-only: each class has a fixed “class teacher” short name.
  const student = demoParent.children.find((c) => c.id === studentId);
  const classLabel = student?.classLabel ?? "";
  if (classLabel.includes("8")) return "Ms R";
  if (classLabel.includes("6")) return "Ms T";
  if (classLabel.includes("5")) return "Ms A";
  return "Class teacher";
}

export function readMeetingRequests(): DemoMeetingRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(MEETING_REQUESTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) return parsed as DemoMeetingRequest[];
    return [];
  } catch {
    return [];
  }
}

export function writeMeetingRequests(next: DemoMeetingRequest[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(MEETING_REQUESTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-meetings-demo-update"));
}

export function addMeetingRequest(input: {
  studentId: string;
  reason: string;
}): DemoMeetingRequest {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `meet_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const req: DemoMeetingRequest = {
    id,
    studentId: input.studentId,
    teacherNameShort: defaultTeacherShortForStudent(input.studentId),
    reason: input.reason.trim(),
    submittedAtISO: new Date().toISOString(),
    status: "REQUESTED",
  };
  const cur = readMeetingRequests();
  writeMeetingRequests([req, ...cur]);
  return req;
}

export function approveMeetingRequest(
  id: string,
  patch: {
    scheduledDate: string;
    scheduledTimeHHMM: string;
    mode: NonNullable<DemoMeetingRequest["mode"]>;
    teacherNote?: string;
  },
): void {
  const cur = readMeetingRequests();
  writeMeetingRequests(
    cur.map((r) =>
      r.id !== id
        ? r
        : {
            ...r,
            status: "APPROVED",
            scheduledDate: patch.scheduledDate,
            scheduledTimeHHMM: patch.scheduledTimeHHMM,
            mode: patch.mode,
            teacherNote: patch.teacherNote?.trim() || undefined,
          },
    ),
  );
}

export function declineMeetingRequest(id: string, note?: string): void {
  const cur = readMeetingRequests();
  writeMeetingRequests(
    cur.map((r) =>
      r.id !== id
        ? r
        : {
            ...r,
            status: "DECLINED",
            teacherNote: note?.trim() || undefined,
          },
    ),
  );
}

export function minTeacherScheduleDateISO(todayIso = DEMO_TODAY_ISO): string {
  // Demo: teacher schedules earliest next day.
  const d = parseISODate(todayIso);
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

