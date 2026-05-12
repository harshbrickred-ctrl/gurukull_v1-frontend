import { StudentProfileReadOnlyView } from "@/components/portal/student/StudentProfileReadOnlyView";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { getStudentPortalReadOnlyProfile } from "@/lib/demoData/parentPortal";

export default function StudentProfilePage() {
  const p = getStudentPortalReadOnlyProfile();

  return (
    <PortalPageChrome
      title="My profile"
      description="Details the school holds for you. If anything looks wrong, ask a parent or guardian or speak to your class teacher—this page is view only."
    >
      <StudentProfileReadOnlyView
        student={p.student}
        schoolName={p.schoolName}
        guardianName={p.guardianName}
        guardianPhone={p.guardianPhone}
        guardianEmail={p.guardianEmail}
        correspondenceAddress={p.correspondenceAddress}
      />
    </PortalPageChrome>
  );
}
