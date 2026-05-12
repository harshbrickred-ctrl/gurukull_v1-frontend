/**
 * Canonical list of school classes for the Admin portal (demo).
 * Student headcount is computed live from admin student records where possible.
 */

import { demoTeacher } from "./teacherPortalDemo";

export type AdminSchoolClass = {
  id: string;
  classLabel: string;
  sectionLabel: string;
  /** Primary room / homeroom */
  homeroom: string;
  classTeacherName: string;
};

const CLASS_LABELS = ["Class 5", "Class 6", "Class 8"] as const;
const SECTIONS = ["A", "B", "C"] as const;

function classId(classLabel: string, sectionLabel: string): string {
  const m = classLabel.match(/\d+/);
  const n = m?.[0] ?? "X";
  return `cls_${n}${sectionLabel}`;
}

function homeroomFor(classLabel: string, section: string): string {
  const floor = classLabel.includes("5") ? "1" : classLabel.includes("6") ? "2" : "3";
  const wing = section === "A" ? "East" : section === "B" ? "North" : "West";
  return `Block ${wing} · Floor ${floor} · ${section}-${floor}0${section === "C" ? "2" : section === "B" ? "1" : "0"}`;
}

/** Deterministic pseudo names for demo class teachers */
const TEACHER_POOL = [
  "Riya Rao",
  "Priya Nair",
  "Anil Khanna",
  "Sneha Menon",
  "Vikram Desai",
  "Kavita Iyer",
  "Rahul Bose",
  "Meera Joshi",
  "Arjun Patil",
] as const;

let idx = 0;
function nextTeacher(): string {
  const t = TEACHER_POOL[idx % TEACHER_POOL.length]!;
  idx++;
  return t;
}

/** Sections that already exist in the Teacher portal story — keep the same class teacher where known. */
const CLASS_TEACHER_OVERRIDES: Record<string, string> = {
  cls_8B: demoTeacher.fullName,
  cls_6C: "Anil Khanna",
  cls_5A: "Priya Nair",
};

const baseClasses: AdminSchoolClass[] = CLASS_LABELS.flatMap((classLabel) =>
  SECTIONS.map((sectionLabel) => {
    const id = classId(classLabel, sectionLabel);
    return {
      id,
      classLabel,
      sectionLabel,
      homeroom: homeroomFor(classLabel, sectionLabel),
      classTeacherName: nextTeacher(),
    };
  }),
);

export const adminSchoolClasses: AdminSchoolClass[] = baseClasses.map((c) => ({
  ...c,
  classTeacherName: CLASS_TEACHER_OVERRIDES[c.id] ?? c.classTeacherName,
}));

export function adminClassDisplayTitle(c: Pick<AdminSchoolClass, "classLabel" | "sectionLabel">): string {
  return `${c.classLabel} · Section ${c.sectionLabel}`;
}
