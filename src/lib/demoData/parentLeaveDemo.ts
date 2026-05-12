import { DEMO_TODAY_ISO } from "./parentPortal";

export const LEAVE_REQUESTS_KEY = "gurukull_leave_requests_v1";

export type DemoLeaveAttachment = {
  fileName: string;
  sizeBytes: number;
};

export type DemoLeaveRequest = {
  id: string;
  studentIds: string[];
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
  reason: string;
  attachment?: DemoLeaveAttachment;
  submittedAtISO: string;
  status: "SUBMITTED" | "APPROVED" | "DECLINED";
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

export function clampToTodayOrLater(iso: string, todayIso = DEMO_TODAY_ISO): string {
  return parseISODate(iso).getTime() < parseISODate(todayIso).getTime()
    ? todayIso
    : iso;
}

export function readLeaveRequests(): DemoLeaveRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LEAVE_REQUESTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) return parsed as DemoLeaveRequest[];
    return [];
  } catch {
    return [];
  }
}

export function writeLeaveRequests(next: DemoLeaveRequest[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(LEAVE_REQUESTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-leave-demo-update"));
}

export function addLeaveRequest(
  input: Omit<DemoLeaveRequest, "id" | "submittedAtISO" | "status">,
): DemoLeaveRequest {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `leave_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const req: DemoLeaveRequest = {
    ...input,
    id,
    submittedAtISO: new Date().toISOString(),
    status: "SUBMITTED",
  };
  const cur = readLeaveRequests();
  writeLeaveRequests([req, ...cur]);
  return req;
}

export function approveLeaveRequest(id: string, note?: string): void {
  const cur = readLeaveRequests();
  writeLeaveRequests(
    cur.map((r) =>
      r.id !== id
        ? r
        : {
            ...r,
            status: "APPROVED",
            teacherNote: note?.trim() || undefined,
          },
    ),
  );
}

export function declineLeaveRequest(id: string, note?: string): void {
  const cur = readLeaveRequests();
  writeLeaveRequests(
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

