import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminLoginActivityWorkspace } from "@/components/portal/superAdmin/SuperAdminLoginActivityWorkspace";

export default function SuperAdminLoginActivityPage() {
  return (
    <PortalPageChrome
      title="Login activity"
      description="Per-tenant login feed, outcomes, geo hints, risk score, and suspicious flags (demo data)."
    >
      <SuperAdminLoginActivityWorkspace />
    </PortalPageChrome>
  );
}

