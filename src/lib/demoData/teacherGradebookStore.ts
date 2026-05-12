import { demoTeacher } from "./teacherPortalDemo";

export const TEACHER_GRADEBOOK_KEY = "gurukull_teacher_gradebook_v1";
export const TEACHER_TERM_REPORTS_KEY = "gurukull_teacher_term_reports_v1";

export type GradeCell = {
  marks: number | null;
  remark?: string;
};

/** classId -> assessmentId -> studentId -> cell */
export type GradebookStore = Record<string, Record<string, Record<string, GradeCell>>>;

export type TermReportRow = {
  studentId: string;
  totalMarks: number;
  totalMax: number;
  percent: number;
  grade: string;
  remark?: string;
};

export type TermReport = {
  id: string;
  classId: string;
  termId: string;
  subject: string;
  publishedAtISO: string;
  publishedBy: string; // teacher short name
  rows: TermReportRow[];
  acknowledgements: Record<string, { acknowledged: boolean; atISO?: string }>;
};

function safeJSON<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readGradebook(): GradebookStore {
  if (typeof window === "undefined") return {};
  const parsed = safeJSON<unknown>(localStorage.getItem(TEACHER_GRADEBOOK_KEY), {});
  if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as GradebookStore;
  return {};
}

export function writeGradebook(next: GradebookStore): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TEACHER_GRADEBOOK_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-teacher-assessments-update"));
}

export function readTermReports(): TermReport[] {
  if (typeof window === "undefined") return [];
  const parsed = safeJSON<unknown>(localStorage.getItem(TEACHER_TERM_REPORTS_KEY), []);
  return Array.isArray(parsed) ? (parsed as TermReport[]) : [];
}

export function writeTermReports(next: TermReport[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TEACHER_TERM_REPORTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("gurukull-teacher-assessments-update"));
}

export function getCell(
  classId: string,
  assessmentId: string,
  studentId: string,
  store: GradebookStore = readGradebook(),
): GradeCell | undefined {
  return store[classId]?.[assessmentId]?.[studentId];
}

export function setCell(
  classId: string,
  assessmentId: string,
  studentId: string,
  cell: GradeCell,
): void {
  const store = readGradebook();
  const byClass = { ...(store[classId] ?? {}) };
  const byAssessment = { ...(byClass[assessmentId] ?? {}) };
  byAssessment[studentId] = cell;
  byClass[assessmentId] = byAssessment;
  store[classId] = byClass;
  writeGradebook(store);
}

export function upsertMarks(
  classId: string,
  assessmentId: string,
  studentId: string,
  marks: number | null,
): void {
  const prev = getCell(classId, assessmentId, studentId) ?? { marks: null };
  setCell(classId, assessmentId, studentId, { ...prev, marks });
}

export function upsertRemark(
  classId: string,
  assessmentId: string,
  studentId: string,
  remark: string,
): void {
  const prev = getCell(classId, assessmentId, studentId) ?? { marks: null };
  const trimmed = remark.trim();
  setCell(classId, assessmentId, studentId, {
    ...prev,
    remark: trimmed ? trimmed : undefined,
  });
}

export function publishTermReport(report: Omit<TermReport, "id" | "publishedAtISO" | "publishedBy">): TermReport {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `report_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const full: TermReport = {
    ...report,
    id,
    publishedAtISO: new Date().toISOString(),
    publishedBy: demoTeacher.shortName,
  };
  const cur = readTermReports();
  writeTermReports([full, ...cur]);
  return full;
}

export function setAcknowledged(reportId: string, studentId: string, acknowledged: boolean): void {
  const cur = readTermReports();
  writeTermReports(
    cur.map((r) => {
      if (r.id !== reportId) return r;
      const next = { ...r.acknowledgements };
      next[studentId] = acknowledged
        ? { acknowledged: true, atISO: new Date().toISOString() }
        : { acknowledged: false };
      return { ...r, acknowledgements: next };
    }),
  );
}

