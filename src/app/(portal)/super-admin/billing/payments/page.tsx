import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminBillingPaymentsWorkspace } from "@/components/portal/superAdmin/SuperAdminBillingPaymentsWorkspace";

export default function SuperAdminPaymentsPage() {
  return (
    <PortalPageChrome
      title="Payments"
      description="Cross-tenant payment feed, pending capture, failed txns, and manual settlement (demo)."
    >
      <SuperAdminBillingPaymentsWorkspace />
    </PortalPageChrome>
  );
}

