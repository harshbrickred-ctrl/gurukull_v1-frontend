import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminEventEditorScreen } from "@/components/portal/admin/AdminEventEditorScreen";

export default function AdminEventCreatePage() {
  return (
    <PortalPageChrome
      title="Create event"
      description="Add event information and multiple images (demo)."
    >
      <AdminEventEditorScreen mode="create" />
    </PortalPageChrome>
  );
}

