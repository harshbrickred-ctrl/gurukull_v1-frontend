import { notFound } from "next/navigation";

import { StudentFeesWorkspace } from "@/components/portal/fees/StudentFeesWorkspace";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { FEES_ACADEMIC_YEAR_LABEL } from "@/lib/demoData/parentFeesWorkflow";
import { demoParent, findStudent } from "@/lib/demoData/parentPortal";

export function generateStaticParams() {
  return demoParent.children.map((c) => ({ studentId: c.id }));
}

export default async function ParentStudentFeesPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const student = findStudent(studentId);
  if (!student) notFound();

  return (
    <PortalPageChrome
      title="Fees"
      description={`${student.fullName} · ${FEES_ACADEMIC_YEAR_LABEL} — structure, monthly ledger, and payment in one view (demo).`}
    >
      <StudentFeesWorkspace student={student} />
    </PortalPageChrome>
  );
}
