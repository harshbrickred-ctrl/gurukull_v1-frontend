import { notFound } from "next/navigation";

import { AcademicTimetableWeek } from "@/components/portal/academic/AcademicTimetableWeek";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { getTimetableForStudent } from "@/lib/demoData/parentAcademicDemo";
import { demoStudentPortalSelf } from "@/lib/demoData/parentPortal";

export default function StudentTimetablePage() {
  const student = demoStudentPortalSelf();
  if (!getTimetableForStudent(student.id)) notFound();

  return (
    <PortalPageChrome
      title="Timetable"
      description={`${student.fullName} · weekly schedule (Mon–Fri). Demo bell times are shared; subjects and rooms differ by class—same grid as Parent portal → Academic → this student.`}
    >
      <AcademicTimetableWeek studentId={student.id} />
    </PortalPageChrome>
  );
}
