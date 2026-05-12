import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminAccessGuard } from "@/components/portal/admin/AdminAccessGuard";
import { AdminSettingsWorkspace } from "@/components/portal/admin/AdminSettingsWorkspace";

export default function AdminSettingsPage() {
  return (
    <PortalPageChrome
      title="Settings"
      description="School profile, calendar, regional defaults, fees policy, notifications, security, branding, integrations, and data lifecycle—saved locally in this browser for the demo."
    >
      <AdminAccessGuard require="settings.read" title="Settings access restricted">
        <AdminSettingsWorkspace />
      </AdminAccessGuard>
    </PortalPageChrome>
  );
}
