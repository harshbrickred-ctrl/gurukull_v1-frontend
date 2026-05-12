import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminAnnouncementEditorScreen } from "@/components/portal/admin/AdminAnnouncementEditorScreen";

export default async function AdminAnnouncementEditPage({
  params,
}: {
  params: Promise<{ announcementId: string }>;
}) {
  const { announcementId } = await params;
  return (
    <PortalPageChrome
      title="Edit announcement"
      description="Update content and audience (demo)."
    >
      <AdminAnnouncementEditorScreen mode="edit" announcementId={announcementId} />
    </PortalPageChrome>
  );
}

