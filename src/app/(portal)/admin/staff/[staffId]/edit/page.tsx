import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminStaffEditScreen } from "@/components/portal/admin/AdminStaffEditScreen";

export default async function AdminStaffEditPage({
  params,
}: {
  params: Promise<{ staffId: string }>;
}) {
  const { staffId } = await params;
  return (
    <PortalPageChrome
      title="Edit staff"
      description="Review and update staff profile details (demo)."
    >
      <AdminStaffEditScreen staffId={staffId} />
    </PortalPageChrome>
  );
}

