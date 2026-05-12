import Link from "next/link";

import { EventsMonthCalendar } from "@/components/portal/events/EventsMonthCalendar";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";

export default function ParentEventsCalendarPage() {
  return (
    <PortalPageChrome
      title="Event calendar"
      description="Browse months, spot upcoming (cyan) and past (violet) days, then select a date to open linked events."
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/parent/events"
          className="text-sm font-semibold text-cyan-800 underline-offset-2 hover:underline"
        >
          ← Events list
        </Link>
      </div>
      <EventsMonthCalendar />
    </PortalPageChrome>
  );
}
