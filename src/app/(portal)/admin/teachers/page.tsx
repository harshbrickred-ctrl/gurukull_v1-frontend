import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminTeachersWorkspace } from "@/components/portal/admin/AdminTeachersWorkspace";

export default function AdminTeachersPage() {
  return (
    <PortalPageChrome
      title="Teachers"
      description="Manage teacher records and keep them up to date (demo)."
    >
      <AdminTeachersWorkspace />
    </PortalPageChrome>
  );
}

