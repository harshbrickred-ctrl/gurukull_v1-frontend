import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminBillingInvoicesWorkspace } from "@/components/portal/superAdmin/SuperAdminBillingInvoicesWorkspace";

export default function SuperAdminInvoicesPage() {
  return (
    <PortalPageChrome
      title="Invoices"
      description="GST-backed invoices per school: issue, track status, and reconcile to payments (demo)."
    >
      <SuperAdminBillingInvoicesWorkspace />
    </PortalPageChrome>
  );
}

