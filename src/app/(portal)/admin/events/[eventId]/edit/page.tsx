import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminEventEditorScreen } from "@/components/portal/admin/AdminEventEditorScreen";

export default async function AdminEventEditPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  return (
    <PortalPageChrome
      title="Edit event"
      description="Update event information and album photos (demo)."
    >
      <AdminEventEditorScreen mode="edit" eventId={eventId} />
    </PortalPageChrome>
  );
}

