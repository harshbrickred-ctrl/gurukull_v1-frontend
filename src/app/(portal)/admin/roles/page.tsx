import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminAccessGuard } from "@/components/portal/admin/AdminAccessGuard";
import { AdminRolesWorkspace } from "@/components/portal/admin/AdminRolesWorkspace";

export default function AdminRolesPage() {
  return (
    <PortalPageChrome
      title="Roles"
      description="School-level RBAC: create roles and assign module permissions (demo)."
    >
      <AdminAccessGuard require="roles.read" title="Roles access restricted">
        <AdminRolesWorkspace />
      </AdminAccessGuard>
    </PortalPageChrome>
  );
}

