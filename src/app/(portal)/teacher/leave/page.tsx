import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { TeacherLeaveApprovals } from "@/components/portal/teacher/TeacherLeaveApprovals";

export default function TeacherLeavePage() {
  return (
    <PortalPageChrome
      title="Leave approvals"
      description="Approve/decline submitted leave requests. Changes reflect back in the parent portal (demo, same device)."
    >
      <TeacherLeaveApprovals />
    </PortalPageChrome>
  );
}

