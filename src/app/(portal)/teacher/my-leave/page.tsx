import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { TeacherLeaveRequestForm } from "@/components/portal/teacher/TeacherLeaveRequestForm";
import { TeacherLeaveRequestsList } from "@/components/portal/teacher/TeacherLeaveRequestsList";

export default function TeacherMyLeavePage() {
  return (
    <PortalPageChrome
      title="My leave"
      description="Apply for your own leave. Only admins can approve or reject (demo)."
    >
      <TeacherLeaveRequestForm />

      <section className="mt-10 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Submitted requests (this device)
        </h3>
        <TeacherLeaveRequestsList />
      </section>
    </PortalPageChrome>
  );
}

