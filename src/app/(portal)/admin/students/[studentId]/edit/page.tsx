import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminStudentEditScreen } from "@/components/portal/admin/AdminStudentEditScreen";

export default async function AdminStudentEditPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  return (
    <PortalPageChrome
      title="Edit student"
      description="Review all fields, upload a raw photo file, then save changes (demo)."
    >
      <AdminStudentEditScreen studentId={studentId} />
    </PortalPageChrome>
  );
}
