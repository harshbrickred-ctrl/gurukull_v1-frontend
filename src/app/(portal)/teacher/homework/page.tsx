import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { TeacherHomeworkComposer } from "@/components/portal/teacher/TeacherHomeworkComposer";

export default function TeacherHomeworkPage() {
  return (
    <PortalPageChrome
      title="Homework"
      description="Create homework with due dates and attachments, then push it to the class (demo)."
    >
      <TeacherHomeworkComposer />
    </PortalPageChrome>
  );
}

