"use client";

import Link from "next/link";

import { EventListCard } from "@/components/portal/events/EventListCard";
import { EventsMonthCalendar } from "@/components/portal/events/EventsMonthCalendar";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { isEventPast, isEventUpcoming } from "@/lib/demoData/parentEventsDemo";
import { useSchoolEvents } from "@/lib/demoData/useSchoolEvents";

export default function ParentEventsPage() {
  const events = useSchoolEvents();
  const upcoming = events.filter((e) => isEventUpcoming(e)).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const past = events.filter((e) => isEventPast(e)).sort((a, b) => b.startDate.localeCompare(a.startDate));

  return (
    <PortalPageChrome
      title="Events"
      description="Upcoming school activities, past celebrations with photo galleries, and a month calendar you can browse (demo)."
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-600">
          Tip: open the <strong>calendar</strong> for a colour-coded month view, then tap a
          date to jump into events.
        </p>
        <Link
          href="/parent/events/calendar"
          className="inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:from-cyan-700 hover:to-violet-700"
        >
          Full calendar view
        </Link>
      </div>

      <section className="mt-6 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Calendar · this month (demo)
        </h3>
        <EventsMonthCalendar />
      </section>

      <section className="mt-10 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-800">
          Upcoming events
        </h3>
        {upcoming.length === 0 ? (
          <p className="text-sm text-slate-600">No upcoming events in the demo set.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {upcoming.map((ev) => (
              <EventListCard key={ev.id} ev={ev} variant="upcoming" />
            ))}
          </div>
        )}
      </section>

      <section className="mt-10 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-violet-800">
          Previously held
        </h3>
        {past.length === 0 ? (
          <p className="text-sm text-slate-600">No past events in the demo set.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {past.map((ev) => (
              <EventListCard key={ev.id} ev={ev} variant="past" />
            ))}
          </div>
        )}
      </section>
    </PortalPageChrome>
  );
}
