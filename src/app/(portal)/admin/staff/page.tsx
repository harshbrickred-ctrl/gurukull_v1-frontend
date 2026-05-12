import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminAccessGuard } from "@/components/portal/admin/AdminAccessGuard";
import { AdminStaffWorkspace } from "@/components/portal/admin/AdminStaffWorkspace";

export default function AdminStaffPage() {
  return (
    <PortalPageChrome
      title="Staff"
      description="Monitor and edit staff profiles with powerful filters (demo)."
    >
      <AdminAccessGuard require="staff.read" title="Staff access restricted">
        <AdminStaffWorkspace />
      </AdminAccessGuard>
    </PortalPageChrome>
  );
}

