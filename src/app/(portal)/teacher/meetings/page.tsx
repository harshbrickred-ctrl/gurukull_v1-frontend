import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { TeacherMeetingApprovals } from "@/components/portal/teacher/TeacherMeetingApprovals";
import { TeacherAdminMeetingRequestPanel } from "@/components/portal/teacher/TeacherAdminMeetingRequestPanel";

export default function TeacherMeetingsPage() {
  return (
    <PortalPageChrome
      title="Meeting requests"
      description="Handle parent meeting approvals and raise meeting requests to Admin (demo)."
    >
      <div className="space-y-10">
        <section className="space-y-3">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Parent → Teacher approvals
          </h3>
          <TeacherMeetingApprovals />
        </section>

        <section className="space-y-3">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Teacher → Admin requests
          </h3>
          <TeacherAdminMeetingRequestPanel />
        </section>
      </div>
    </PortalPageChrome>
  );
}

