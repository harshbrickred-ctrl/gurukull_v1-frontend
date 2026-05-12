import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminAccessGuard } from "@/components/portal/admin/AdminAccessGuard";
import { AdminStudentsWorkspace } from "@/components/portal/admin/AdminStudentsWorkspace";

export default function AdminStudentsPage() {
  return (
    <PortalPageChrome
      title="Students"
      description="Principal view: manage student records (create, edit, deactivate, delete) with fast filters (demo)."
    >
      <AdminAccessGuard require="students.read" title="Students access restricted">
        <AdminStudentsWorkspace />
      </AdminAccessGuard>
    </PortalPageChrome>
  );
}

