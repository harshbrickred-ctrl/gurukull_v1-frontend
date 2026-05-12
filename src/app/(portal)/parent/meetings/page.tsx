import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { MeetingRequestForm } from "@/components/portal/meetings/MeetingRequestForm";
import { MeetingRequestsList } from "@/components/portal/meetings/MeetingRequestsList";

export default function ParentMeetingsPage() {
  return (
    <PortalPageChrome
      title="Meetings"
      description="Request a meeting with your child’s class teacher. Only teachers can approve and set date/time."
    >
      <MeetingRequestForm />

      <section className="mt-10 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Your meeting requests (this device)
        </h3>
        <MeetingRequestsList />
      </section>
    </PortalPageChrome>
  );
}
