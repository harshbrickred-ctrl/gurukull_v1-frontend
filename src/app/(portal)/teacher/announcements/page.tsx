import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { TeacherAnnouncementsWorkspace } from "@/components/portal/teacher/TeacherAnnouncementsWorkspace";

export default function TeacherAnnouncementsPage() {
  return (
    <PortalPageChrome
      title="Announcements"
      description="Publish announcements targeted by class/section (demo), add attachments, and view read receipt counts (scaffold)."
    >
      <TeacherAnnouncementsWorkspace />
    </PortalPageChrome>
  );
}

