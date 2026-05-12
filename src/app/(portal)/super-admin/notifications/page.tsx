import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminNotificationsWorkspace } from "@/components/portal/superAdmin/SuperAdminNotificationsWorkspace";

export default function SuperAdminNotificationsPage() {
  return (
    <PortalPageChrome
      title="Notifications"
      description="Broadcast announcements across tenants (in-app/email/SMS), with scheduling and targeting (demo)."
    >
      <SuperAdminNotificationsWorkspace />
    </PortalPageChrome>
  );
}

