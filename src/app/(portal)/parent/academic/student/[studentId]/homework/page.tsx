import { notFound } from "next/navigation";

import { AcademicHomeworkList } from "@/components/portal/academic/AcademicHomeworkList";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { hasAcademicDemo } from "@/lib/demoData/parentAcademicDemo";
import { findStudent } from "@/lib/demoData/parentPortal";

export default async function AcademicHomeworkPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const student = findStudent(studentId);
  if (!student || !hasAcademicDemo(studentId)) notFound();

  return (
    <PortalPageChrome
      title="Homework & assignments"
      description={`${student.fullName} · due dates and status. Attachments are placeholders only in this demo.`}
    >
      <AcademicHomeworkList studentId={studentId} />
    </PortalPageChrome>
  );
}
