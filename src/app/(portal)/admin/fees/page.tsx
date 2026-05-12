import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminAccessGuard } from "@/components/portal/admin/AdminAccessGuard";
import { AdminFeesWorkspace } from "@/components/portal/admin/AdminFeesWorkspace";

export default function AdminFeesPage() {
  return (
    <PortalPageChrome
      title="Fees"
      description="Owner view: full transparency on fees collections and payroll (demo)."
    >
      <AdminAccessGuard require="fees.read" title="Fees access restricted">
        <AdminFeesWorkspace />
      </AdminAccessGuard>
    </PortalPageChrome>
  );
}

