import { notFound } from "next/navigation";

import { AcademicExamList } from "@/components/portal/academic/AcademicExamList";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { hasAcademicDemo } from "@/lib/demoData/parentAcademicDemo";
import { demoStudentPortalSelf } from "@/lib/demoData/parentPortal";

export default function StudentExamsPage() {
  const student = demoStudentPortalSelf();
  if (!hasAcademicDemo(student.id)) notFound();

  return (
    <PortalPageChrome
      title="Exam calendar"
      description={`${student.fullName} · unit tests, mid-term, and finals. Clashes highlight overlapping sessions on the same day (demo)—same list as Parent portal → Academic → Exams for your profile.`}
    >
      <AcademicExamList studentId={student.id} />
    </PortalPageChrome>
  );
}
