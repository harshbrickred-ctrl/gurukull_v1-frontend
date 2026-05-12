import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminAnnouncementEditorScreen } from "@/components/portal/admin/AdminAnnouncementEditorScreen";

export default function AdminAnnouncementCreatePage() {
  return (
    <PortalPageChrome
      title="New announcement"
      description="Compose and target your announcement (demo)."
    >
      <AdminAnnouncementEditorScreen mode="create" />
    </PortalPageChrome>
  );
}

