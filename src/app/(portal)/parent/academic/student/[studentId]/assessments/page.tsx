import { notFound } from "next/navigation";

import { AcademicAssessmentsTable } from "@/components/portal/academic/AcademicAssessmentsTable";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { hasAcademicDemo } from "@/lib/demoData/parentAcademicDemo";
import { findStudent } from "@/lib/demoData/parentPortal";

export default async function AcademicAssessmentsPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const student = findStudent(studentId);
  if (!student || !hasAcademicDemo(studentId)) notFound();

  return (
    <PortalPageChrome
      title="Assessments & report cards"
      description={`${student.fullName} · term-wise grades or remarks. Download buttons are non-functional placeholders.`}
    >
      <AcademicAssessmentsTable studentId={studentId} />
    </PortalPageChrome>
  );
}
