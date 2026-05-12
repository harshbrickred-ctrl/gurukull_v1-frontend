import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { LeaveRequestForm } from "@/components/portal/leave/LeaveRequestForm";
import { LeaveRequestsList } from "@/components/portal/leave/LeaveRequestsList";

export default function ParentLeavePage() {
  return (
    <PortalPageChrome
      title="Leave request"
      description="Apply for leave via calendar, select one or more children, add a reason and optional attachment, then submit (demo)."
    >
      <LeaveRequestForm />

      <section className="mt-10 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Submitted requests (this device)
        </h3>
        <LeaveRequestsList />
      </section>
    </PortalPageChrome>
  );
}
