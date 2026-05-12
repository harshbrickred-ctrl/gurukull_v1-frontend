import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { AdminTeacherMeetingApprovals } from "@/components/portal/admin/AdminTeacherMeetingApprovals";

export default function AdminMeetingsPage() {
  return (
    <PortalPageChrome
      title="Meetings"
      description="Approve or decline teacher meeting requests and schedule date/time (demo)."
    >
      <AdminTeacherMeetingApprovals />
    </PortalPageChrome>
  );
}

