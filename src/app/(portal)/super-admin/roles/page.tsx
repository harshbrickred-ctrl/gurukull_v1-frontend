import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminRolesWorkspace } from "@/components/portal/superAdmin/SuperAdminRolesWorkspace";

export default function SuperAdminRolesPage() {
  return (
    <PortalPageChrome
      title="Roles & permissions"
      description="Platform RBAC for Gurukull staff: tenants, billing, security, support, and SaaS settings (demo)."
    >
      <SuperAdminRolesWorkspace />
    </PortalPageChrome>
  );
}

