import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminTeacherEditScreen } from "@/components/portal/admin/AdminTeacherEditScreen";

export default async function AdminTeacherEditPage({
  params,
}: {
  params: Promise<{ teacherId: string }>;
}) {
  const { teacherId } = await params;
  return (
    <PortalPageChrome
      title="Edit teacher"
      description="Review all fields, upload a raw photo file, then save changes (demo)."
    >
      <AdminTeacherEditScreen teacherId={teacherId} />
    </PortalPageChrome>
  );
}

