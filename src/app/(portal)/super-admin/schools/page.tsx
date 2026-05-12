import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminSchoolsWorkspace } from "@/components/portal/superAdmin/SuperAdminSchoolsWorkspace";

export default function SuperAdminSchoolsPage() {
  return (
    <PortalPageChrome
      title="Schools"
      description="Multi-tenant control center: onboard, suspend, renew, and monitor every school."
    >
      <SuperAdminSchoolsWorkspace />
    </PortalPageChrome>
  );
}

