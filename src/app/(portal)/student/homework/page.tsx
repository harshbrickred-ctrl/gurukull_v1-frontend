import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AcademicHomeworkList } from "@/components/portal/academic/AcademicHomeworkList";
import { demoParent } from "@/lib/demoData/parentPortal";

export default function StudentHomeworkPage() {
  const student = demoParent.children[0]!;
  return (
    <PortalPageChrome
      title="Homework"
      description={`Assignments and due dates for ${student.classLabel} · Sec ${student.sectionLabel}. Teacher-posted homework appears here too (demo).`}
    >
      <AcademicHomeworkList studentId={student.id} />
    </PortalPageChrome>
  );
}
