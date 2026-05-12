import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminBillingPlansWorkspace } from "@/components/portal/superAdmin/SuperAdminBillingPlansWorkspace";

export default function SuperAdminPlansPage() {
  return (
    <PortalPageChrome
      title="Pricing plans"
      description="SaaS catalog: base + per-student pricing, GST, trials, and plan lifecycle (demo)."
    >
      <SuperAdminBillingPlansWorkspace />
    </PortalPageChrome>
  );
}

