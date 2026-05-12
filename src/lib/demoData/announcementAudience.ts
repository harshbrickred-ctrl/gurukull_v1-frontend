import type { DemoStudent } from "./parentPortal";
import { findTeacherClassByLabelSection } from "./teacherPortalDemo";
import type { AnnouncementTarget } from "./teacherAnnouncementsDemo";

export function classIdForStudent(student: DemoStudent): string | null {
  return (
    findTeacherClassByLabelSection(student.classLabel, student.sectionLabel)?.id ??
    null
  );
}

export function targetMatchesStudent(
  target: AnnouncementTarget,
  student: DemoStudent,
): boolean {
  if (target.kind === "ALL") return true;
  const classId = classIdForStudent(student);
  return Boolean(classId && classId === target.classId);
}

