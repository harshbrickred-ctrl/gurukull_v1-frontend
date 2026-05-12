"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import {
  eventsForCalendarDay,
  eventTouchesDate,
  formatTimeRange,
  isoFromYmd,
  isEventPast,
  isEventUpcoming,
  parseISODate,
  type DemoSchoolEvent,
} from "@/lib/demoData/parentEventsDemo";
import { useSchoolEvents } from "@/lib/demoData/useSchoolEvents";
import { DEMO_TODAY_ISO } from "@/lib/demoData/parentPortal";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function daysInMonth(year: number, month0: number): number {
  return new Date(year, month0 + 1, 0).getDate();
}

/** Monday = 0 … Sunday = 6 for first of month. */
function mondayOffsetFirstOfMonth(year: number, month0: number): number {
  const dow = new Date(year, month0, 1).getDay();
  return (dow + 6) % 7;
}

function monthLabel(year: number, month0: number): string {
  return new Date(year, month0, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

type EventsMonthCalendarProps = {
  /** Initial visible month (0 = Jan). Default May 2026. */
  initialYear?: number;
  initialMonth0?: number;
};

export function EventsMonthCalendar({
  initialYear = 2026,
  initialMonth0 = 4,
}: EventsMonthCalendarProps) {
  const [y, setY] = useState(initialYear);
  const [m0, setM0] = useState(initialMonth0);
  const [selectedIso, setSelectedIso] = useState<string | null>(null);
  const events = useSchoolEvents();

  const grid = useMemo(() => {
    const total = daysInMonth(y, m0);
    const offset = mondayOffsetFirstOfMonth(y, m0);
    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < offset; i++) cells.push({ day: null, iso: null });
    for (let d = 1; d <= total; d++) {
      cells.push({ day: d, iso: isoFromYmd(y, m0, d) });
    }
    while (cells.length % 7 !== 0) cells.push({ day: null, iso: null });
    while (cells.length < 42) cells.push({ day: null, iso: null });
    return cells;
  }, [y, m0]);

  const selectedEvents =
    selectedIso != null ? eventsForCalendarDay(selectedIso, events) : [];

  function prevMonth() {
    setM0((prev) => {
      if (prev === 0) {
        setY((yy) => yy - 1);
        return 11;
      }
      return prev - 1;
    });
  }

  function nextMonth() {
    setM0((prev) => {
      if (prev === 11) {
        setY((yy) => yy + 1);
        return 0;
      }
      return prev + 1;
    });
  }

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-gradient-to-br from-cyan-500/12 via-white to-violet-500/14 shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-900/10 bg-white/40 px-4 py-3 backdrop-blur-sm sm:px-5">
          <button
            type="button"
            onClick={prevMonth}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-900/10 bg-white/80 text-slate-700 shadow-sm transition hover:border-cyan-400/40 hover:text-cyan-900"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <div className="text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              School calendar
            </p>
            <h3 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
              {monthLabel(y, m0)}
            </h3>
          </div>
          <button
            type="button"
            onClick={nextMonth}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-900/10 bg-white/80 text-slate-700 shadow-sm transition hover:border-cyan-400/40 hover:text-cyan-900"
            aria-label="Next month"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-px bg-slate-900/10 p-px sm:gap-0.5 sm:p-1">
          {WEEKDAY_LABELS.map((wd) => (
            <div
              key={wd}
              className="bg-white/90 py-2 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 sm:py-2.5"
            >
              {wd}
            </div>
          ))}
          {grid.map((cell, idx) => (
            <CalendarCell
              key={idx}
              day={cell.day}
              iso={cell.iso}
              todayIso={DEMO_TODAY_ISO}
              selectedIso={selectedIso}
              onSelect={setSelectedIso}
              events={events}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-500 shadow-sm ring-2 ring-cyan-500/30" />
          Upcoming
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-violet-400 shadow-sm ring-2 ring-violet-400/35" />
          Past
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300 ring-2 ring-slate-400/40" />
          Today (demo)
        </span>
      </div>

      {selectedIso ? (
        <div className="glass-medium rounded-2xl border border-slate-900/10 p-4 sm:p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Selected day
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {parseISODate(selectedIso).toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          {selectedEvents.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">No school events on this date.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {selectedEvents.map((ev) => (
                <li key={ev.id}>
                  <Link
                    href={`/parent/events/${ev.id}`}
                    className="block rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2.5 transition hover:border-cyan-400/35 hover:bg-cyan-50/50"
                  >
                    <span className="text-xs font-semibold text-slate-900">{ev.title}</span>
                    <span className="mt-0.5 block text-[11px] text-slate-500">
                      {ev.category}
                      {formatTimeRange(ev) ? ` · ${formatTimeRange(ev)}` : ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <p className="text-center text-xs text-slate-500">
          Tap a date with dots to see events for that day.
        </p>
      )}
    </div>
  );
}

function CalendarCell({
  day,
  iso,
  todayIso,
  selectedIso,
  onSelect,
  events,
}: {
  day: number | null;
  iso: string | null;
  todayIso: string;
  selectedIso: string | null;
  onSelect: (iso: string) => void;
  events: DemoSchoolEvent[];
}) {
  if (day == null || iso == null) {
    return (
      <div className="min-h-[4.5rem] bg-slate-50/50 sm:min-h-[5.25rem]" aria-hidden />
    );
  }

  const onDay = events.filter((e) => eventTouchesDate(e, iso));
  const hasUpcoming = onDay.some((e) => isEventUpcoming(e));
  const hasPast = onDay.some((e) => isEventPast(e));
  const isToday = iso === todayIso;
  const isSelected = iso === selectedIso;

  return (
    <button
      type="button"
      onClick={() => onSelect(iso)}
      className={`relative flex min-h-[4.5rem] flex-col border border-transparent bg-white/85 p-1.5 text-left transition sm:min-h-[5.25rem] sm:p-2 ${
        isSelected
          ? "z-[1] border-cyan-500/50 ring-2 ring-cyan-500/35"
          : "hover:border-cyan-300/40 hover:bg-cyan-50/30"
      } ${isToday ? "bg-gradient-to-b from-cyan-500/15 to-white/90" : ""}`}
    >
      <span
        className={`text-xs font-semibold tabular-nums sm:text-sm ${
          isToday ? "text-cyan-900" : "text-slate-800"
        }`}
      >
        {day}
      </span>
      {onDay.length > 0 ? (
        <div className="mt-auto flex flex-wrap gap-0.5">
          {hasUpcoming ? (
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 shadow-sm ring-1 ring-cyan-500/40 sm:h-2 sm:w-2" />
          ) : null}
          {hasPast ? (
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-sm ring-1 ring-violet-400/40 sm:h-2 sm:w-2" />
          ) : null}
          {onDay.length > 1 ? (
            <span className="ml-0.5 text-[9px] font-bold text-slate-400">+{onDay.length - 1}</span>
          ) : null}
        </div>
      ) : null}
    </button>
  );
}
