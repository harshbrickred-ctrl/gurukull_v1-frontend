import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminClassesWorkspace } from "@/components/portal/admin/AdminClassesWorkspace";

export default function AdminClassesPage() {
  return (
    <PortalPageChrome
      title="Classes"
      description="School-wide class sections, homerooms, class teachers, and live headcount from student records (demo)."
    >
      <AdminClassesWorkspace />
    </PortalPageChrome>
  );
}
