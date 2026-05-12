import { notFound } from "next/navigation";

import { AcademicTimetableWeek } from "@/components/portal/academic/AcademicTimetableWeek";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { getTimetableForStudent } from "@/lib/demoData/parentAcademicDemo";
import { findStudent } from "@/lib/demoData/parentPortal";

export default async function AcademicTimetablePage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const student = findStudent(studentId);
  if (!student || !getTimetableForStudent(studentId)) notFound();

  return (
    <PortalPageChrome
      title="Timetable"
      description={`${student.fullName} · weekly schedule (Mon–Fri). Demo bell times are shared; subjects and rooms differ by class.`}
    >
      <AcademicTimetableWeek studentId={studentId} />
    </PortalPageChrome>
  );
}
