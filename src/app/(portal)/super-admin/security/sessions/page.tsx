import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminSecuritySessionsWorkspace } from "@/components/portal/superAdmin/SuperAdminSecuritySessionsWorkspace";

export default function SuperAdminSessionsPage() {
  return (
    <PortalPageChrome
      title="Sessions"
      description="Active sessions by tenant, MFA state, revoke one session or bulk-revoke for a school (demo)."
    >
      <SuperAdminSecuritySessionsWorkspace />
    </PortalPageChrome>
  );
}

