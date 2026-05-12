import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { TeacherAssessmentsWorkspace } from "@/components/portal/teacher/TeacherAssessmentsWorkspace";

export default function TeacherAssessmentsPage() {
  return (
    <PortalPageChrome
      title="Assessments"
      description="Gradebook entry, term reports, export (demo), and parent acknowledgements tracking."
    >
      <TeacherAssessmentsWorkspace />
    </PortalPageChrome>
  );
}

