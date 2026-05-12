import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminTeacherLeaveApprovals } from "@/components/portal/admin/AdminTeacherLeaveApprovals";

export default function AdminLeavePage() {
  return (
    <PortalPageChrome
      title="Leave"
      description="Approve or decline staff (teacher) leave requests (demo)."
    >
      <AdminTeacherLeaveApprovals />
    </PortalPageChrome>
  );
}

