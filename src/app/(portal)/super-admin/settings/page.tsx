import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { SuperAdminPlatformSettingsWorkspace } from "@/components/portal/superAdmin/SuperAdminPlatformSettingsWorkspace";

export default function SuperAdminPlatformSettingsPage() {
  return (
    <PortalPageChrome
      title="Platform settings"
      description="Branding, support contacts, delivery defaults, tenant limits, feature flags, and backup policy (demo persistence)."
    >
      <SuperAdminPlatformSettingsWorkspace />
    </PortalPageChrome>
  );
}

