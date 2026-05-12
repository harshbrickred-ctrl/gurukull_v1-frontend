import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminDashboardWorkspace } from "@/components/portal/superAdmin/SuperAdminDashboardWorkspace";

export default function SuperAdminDashboardPage() {
  return (
    <PortalPageChrome
      title="Super Admin dashboard"
      description="God-level control for the SaaS platform: schools, revenue, health, and security (demo)."
    >
      <SuperAdminDashboardWorkspace />
    </PortalPageChrome>
  );
}

