import { notFound } from "next/navigation";

import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { StudentReportCardsExperience } from "@/components/portal/student/StudentReportCardsExperience";
import { hasAcademicDemo } from "@/lib/demoData/parentAcademicDemo";
import { demoStudentPortalSelf } from "@/lib/demoData/parentPortal";

export default function StudentReportCardsPage() {
  const student = demoStudentPortalSelf();
  if (!hasAcademicDemo(student.id)) notFound();

  return (
    <PortalPageChrome
      title="Report cards"
      description={`${student.fullName} · term-wise grades/remarks across years. Download buttons are placeholders in this demo.`}
    >
      <StudentReportCardsExperience studentId={student.id} />
    </PortalPageChrome>
  );
}

