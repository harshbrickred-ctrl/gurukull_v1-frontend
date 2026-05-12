import { notFound } from "next/navigation";

import { AcademicExamList } from "@/components/portal/academic/AcademicExamList";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { hasAcademicDemo } from "@/lib/demoData/parentAcademicDemo";
import { findStudent } from "@/lib/demoData/parentPortal";

export default async function AcademicExamsPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const student = findStudent(studentId);
  if (!student || !hasAcademicDemo(studentId)) notFound();

  return (
    <PortalPageChrome
      title="Exam calendar"
      description={`${student.fullName} · unit tests, mid-term, and finals. Clashes highlight overlapping sessions on the same day (demo).`}
    >
      <AcademicExamList studentId={studentId} />
    </PortalPageChrome>
  );
}
