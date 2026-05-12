import { AcademicChildrenHub } from "@/components/portal/academic/AcademicChildrenHub";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { demoParent } from "@/lib/demoData/parentPortal";

export default function ParentAcademicPage() {
  return (
    <PortalPageChrome
      title="Academic"
      description="Choose a child to open their timetable, homework, assessments, and exam calendar—each set is different in this demo."
    >
      <AcademicChildrenHub students={demoParent.children} />
    </PortalPageChrome>
  );
}
