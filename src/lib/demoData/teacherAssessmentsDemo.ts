export type DemoTerm = {
  id: string;
  label: string;
  academicYear: string;
};

export type DemoAssessmentItem = {
  id: string;
  termId: string;
  classId: string;
  subject: string;
  title: string;
  maxMarks: number;
  heldOn: string; // YYYY-MM-DD
  type: "UNIT" | "MID" | "FINAL" | "ASSIGNMENT";
};

export const demoTerms: DemoTerm[] = [
  { id: "term_1_2627", label: "Term 1", academicYear: "2026–27" },
  { id: "term_2_2627", label: "Term 2", academicYear: "2026–27" },
];

export const demoAssessmentItems: DemoAssessmentItem[] = [
  {
    id: "asmt_8B_eng_ut1",
    termId: "term_1_2627",
    classId: "cls_8B",
    subject: "English",
    title: "Unit Test 1",
    maxMarks: 20,
    heldOn: "2026-05-10",
    type: "UNIT",
  },
  {
    id: "asmt_8B_eng_assign1",
    termId: "term_1_2627",
    classId: "cls_8B",
    subject: "English",
    title: "Assignment 1 (Writing)",
    maxMarks: 10,
    heldOn: "2026-05-18",
    type: "ASSIGNMENT",
  },
  {
    id: "asmt_8B_eng_mid",
    termId: "term_1_2627",
    classId: "cls_8B",
    subject: "English",
    title: "Mid-term",
    maxMarks: 50,
    heldOn: "2026-06-12",
    type: "MID",
  },
  {
    id: "asmt_6C_eng_ut1",
    termId: "term_1_2627",
    classId: "cls_6C",
    subject: "English",
    title: "Unit Test 1",
    maxMarks: 20,
    heldOn: "2026-05-11",
    type: "UNIT",
  },
  {
    id: "asmt_5A_eng_ut1",
    termId: "term_1_2627",
    classId: "cls_5A",
    subject: "English",
    title: "Unit Test 1",
    maxMarks: 20,
    heldOn: "2026-05-09",
    type: "UNIT",
  },
];

export function findTerm(termId: string): DemoTerm | undefined {
  return demoTerms.find((t) => t.id === termId);
}

export function itemsForTermClass(termId: string, classId: string): DemoAssessmentItem[] {
  return demoAssessmentItems
    .filter((a) => a.termId === termId && a.classId === classId)
    .sort((a, b) => a.heldOn.localeCompare(b.heldOn));
}

export function gradeLabel(percent: number): string {
  if (percent >= 90) return "A1";
  if (percent >= 80) return "A2";
  if (percent >= 70) return "B1";
  if (percent >= 60) return "B2";
  if (percent >= 50) return "C1";
  if (percent >= 40) return "C2";
  return "D";
}

export function assessmentTypeLabel(t: DemoAssessmentItem["type"]): string {
  const map: Record<DemoAssessmentItem["type"], string> = {
    UNIT: "Unit test",
    MID: "Mid-term",
    FINAL: "Final",
    ASSIGNMENT: "Assignment",
  };
  return map[t];
}

