import { DEMO_TODAY_ISO } from "./parentPortal";

export const TEACHER_HOMEWORK_KEY = "gurukull_teacher_homework_v1";

export type DemoHomeworkAttachment = {
  fileName: string;
  sizeBytes: number;
};

export type DemoTeacherHomeworkPost = {
  id: string;
  classId: string;
  subject: string;
  title: string;
  details?: string;
  dueOn: string; // YYYY-MM-DD
  attachments: DemoHomeworkAttachment[];
  postedAtISO: string;
};

export function readTeacherHomework(): DemoTeacherHomeworkPost[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(TEACHER_HOMEWORK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) return parsed as DemoTeacherHomeworkPost[];
    return [];
  } catch {
    return [];
  }
}

export function writeTeacherHomework(next: DemoTeacherHomeworkPost[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TEACHER_HOMEWORK_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-teacher-homework-update"));
}

export function addTeacherHomeworkPost(
  input: Omit<DemoTeacherHomeworkPost, "id" | "postedAtISO">,
): DemoTeacherHomeworkPost {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `hw_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const post: DemoTeacherHomeworkPost = {
    ...input,
    id,
    postedAtISO: new Date().toISOString(),
  };
  const cur = readTeacherHomework();
  writeTeacherHomework([post, ...cur]);
  return post;
}

export function postsForClass(
  classId: string,
  list: DemoTeacherHomeworkPost[] = readTeacherHomework(),
): DemoTeacherHomeworkPost[] {
  return list
    .filter((p) => p.classId === classId)
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn));
}

export function todayISO(): string {
  return DEMO_TODAY_ISO;
}

