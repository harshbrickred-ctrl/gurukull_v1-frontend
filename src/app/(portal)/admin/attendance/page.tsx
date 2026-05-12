import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminTeacherAttendanceWorkspace } from "@/components/portal/admin/AdminTeacherAttendanceWorkspace";

export default function AdminAttendancePage() {
  return (
    <PortalPageChrome
      title="Attendance"
      description="Admin view: teacher attendance captured via different sources (manual / POS / machine)."
    >
      <AdminTeacherAttendanceWorkspace />
    </PortalPageChrome>
  );
}

