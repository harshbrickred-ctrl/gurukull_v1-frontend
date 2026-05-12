import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminAccessGuard } from "@/components/portal/admin/AdminAccessGuard";
import { AdminEventsWorkspace } from "@/components/portal/admin/AdminEventsWorkspace";

export default function AdminEventsPage() {
  return (
    <PortalPageChrome
      title="Events"
      description="Create events and photo albums shown to parents and students (demo)."
    >
      <AdminAccessGuard require="events.read" title="Events access restricted">
        <AdminEventsWorkspace />
      </AdminAccessGuard>
    </PortalPageChrome>
  );
}

