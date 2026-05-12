import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminAccessGuard } from "@/components/portal/admin/AdminAccessGuard";
import { AdminAnnouncementsWorkspace } from "@/components/portal/admin/AdminAnnouncementsWorkspace";

export default function AdminAnnouncementsPage() {
  return (
    <PortalPageChrome
      title="Announcements"
      description="Send announcements to student/parent, teacher, or both (demo)."
    >
      <AdminAccessGuard require="announcements.read" title="Announcements access restricted">
        <AdminAnnouncementsWorkspace />
      </AdminAccessGuard>
    </PortalPageChrome>
  );
}

