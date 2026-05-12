import { demoTeacher } from "./teacherPortalDemo";

export const TEACHER_ANNOUNCEMENTS_KEY = "gurukull_teacher_announcements_v1";

export type AnnouncementAttachment = {
  fileName: string;
  sizeBytes: number;
};

export type AnnouncementTarget =
  | { kind: "ALL" }
  | { kind: "CLASS"; classId: string };

export type DemoTeacherAnnouncement = {
  id: string;
  title: string;
  body: string;
  target: AnnouncementTarget;
  attachments: AnnouncementAttachment[];
  postedAtISO: string;
  postedBy: string; // teacher short name
  /** recipientId -> readAtISO (demo) */
  readReceipts: Record<string, string>;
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

export function readTeacherAnnouncements(): DemoTeacherAnnouncement[] {
  if (typeof window === "undefined") return [];
  return safeArray<DemoTeacherAnnouncement>(
    localStorage.getItem(TEACHER_ANNOUNCEMENTS_KEY),
  );
}

export function writeTeacherAnnouncements(next: DemoTeacherAnnouncement[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TEACHER_ANNOUNCEMENTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-teacher-announcements-update"));
}

export function addTeacherAnnouncement(
  input: Omit<DemoTeacherAnnouncement, "id" | "postedAtISO" | "postedBy" | "readReceipts">,
): DemoTeacherAnnouncement {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `ann_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const ann: DemoTeacherAnnouncement = {
    ...input,
    id,
    postedAtISO: new Date().toISOString(),
    postedBy: demoTeacher.shortName,
    readReceipts: {},
  };
  const cur = readTeacherAnnouncements();
  writeTeacherAnnouncements([ann, ...cur]);
  return ann;
}

export function markAnnouncementRead(announcementId: string, recipientId: string): void {
  const cur = readTeacherAnnouncements();
  writeTeacherAnnouncements(
    cur.map((a) =>
      a.id !== announcementId
        ? a
        : {
            ...a,
            readReceipts: {
              ...a.readReceipts,
              [recipientId]: new Date().toISOString(),
            },
          },
    ),
  );
}

