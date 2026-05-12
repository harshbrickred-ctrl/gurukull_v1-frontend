import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminDashboardOverview } from "@/components/portal/admin/AdminDashboardOverview";

export default function AdminDashboardPage() {
  return (
    <PortalPageChrome
      title="Admin dashboard"
      description="Quick overview of key modules with live demo counts (local)."
    >
      <AdminDashboardOverview />
    </PortalPageChrome>
  );
}

