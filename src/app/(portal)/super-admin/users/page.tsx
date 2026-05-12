import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminUsersWorkspace } from "@/components/portal/superAdmin/SuperAdminUsersWorkspace";

export default function SuperAdminUsersPage() {
  return (
    <PortalPageChrome
      title="Users"
      description="Global user control across all schools: search, lock/unlock, password resets, and force logout (demo)."
    >
      <SuperAdminUsersWorkspace />
    </PortalPageChrome>
  );
}

