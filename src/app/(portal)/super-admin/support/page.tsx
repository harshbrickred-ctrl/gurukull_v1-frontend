import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminSupportWorkspace } from "@/components/portal/superAdmin/SuperAdminSupportWorkspace";

export default function SuperAdminSupportPage() {
  return (
    <PortalPageChrome
      title="Support"
      description="Ticketing and conversation view across all schools: triage, assignment, and resolution (demo)."
    >
      <SuperAdminSupportWorkspace />
    </PortalPageChrome>
  );
}

