"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";

import { DEMO_TODAY_ISO } from "@/lib/demoData/parentPortal";
import { parseISODate } from "@/lib/demoData/parentLeaveDemo";

function daysInMonth(year: number, month0: number): number {
  return new Date(year, month0 + 1, 0).getDate();
}

/** Monday = 0 … Sunday = 6 for first of month. */
function mondayOffsetFirstOfMonth(year: number, month0: number): number {
  const dow = new Date(year, month0, 1).getDay();
  return (dow + 6) % 7;
}

function isoFromYmd(y: number, m0: number, d: number): string {
  const mm = String(m0 + 1).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

function monthLabel(year: number, month0: number): string {
  return new Date(year, month0, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export type LeaveRange = { from: string | null; to: string | null };

export function LeaveRangeCalendar({
  value,
  onChange,
  minIso = DEMO_TODAY_ISO,
  initialYear = 2026,
  initialMonth0 = 4, // May 2026
}: {
  value: LeaveRange;
  onChange: (next: LeaveRange) => void;
  minIso?: string;
  initialYear?: number;
  initialMonth0?: number;
}) {
  const [y, setY] = useState(initialYear);
  const [m0, setM0] = useState(initialMonth0);

  const grid = useMemo(() => {
    const total = daysInMonth(y, m0);
    const offset = mondayOffsetFirstOfMonth(y, m0);
    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < offset; i++) cells.push({ day: null, iso: null });
    for (let d = 1; d <= total; d++) cells.push({ day: d, iso: isoFromYmd(y, m0, d) });
    while (cells.length % 7 !== 0) cells.push({ day: null, iso: null });
    while (cells.length < 42) cells.push({ day: null, iso: null });
    return cells;
  }, [y, m0]);

  const minT = parseISODate(minIso).getTime();
  const fromT = value.from ? parseISODate(value.from).getTime() : null;
  const toT = value.to ? parseISODate(value.to).getTime() : null;
  const hasRange = fromT != null && toT != null;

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

  function pick(iso: string) {
    const t = parseISODate(iso).getTime();
    if (t < minT) return;

    if (value.from == null || hasRange) {
      onChange({ from: iso, to: null });
      return;
    }
    const a = parseISODate(value.from).getTime();
    if (t >= a) onChange({ from: value.from, to: iso });
    else onChange({ from: iso, to: value.from });
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-gradient-to-br from-cyan-500/10 via-white to-emerald-500/10 shadow-sm">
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
            Leave calendar
          </p>
          <h3 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            {monthLabel(y, m0)}
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-600">
            Tap start date, then end date (future dates only in demo).
          </p>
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
            minIso={minIso}
            fromIso={value.from}
            toIso={value.to}
            onPick={pick}
          />
        ))}
      </div>
    </div>
  );
}

function CalendarCell({
  day,
  iso,
  minIso,
  fromIso,
  toIso,
  onPick,
}: {
  day: number | null;
  iso: string | null;
  minIso: string;
  fromIso: string | null;
  toIso: string | null;
  onPick: (iso: string) => void;
}) {
  if (!day || !iso) {
    return <div className="min-h-[4.5rem] bg-slate-50/50 sm:min-h-[5.25rem]" aria-hidden />;
  }

  const t = parseISODate(iso).getTime();
  const minT = parseISODate(minIso).getTime();
  const disabled = t < minT;
  const fromT = fromIso ? parseISODate(fromIso).getTime() : null;
  const toT = toIso ? parseISODate(toIso).getTime() : null;
  const inRange =
    fromT != null && toT != null ? t >= Math.min(fromT, toT) && t <= Math.max(fromT, toT) : false;
  const isStart = fromIso === iso;
  const isEnd = toIso === iso;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPick(iso)}
      className={`relative flex min-h-[4.5rem] flex-col bg-white/85 p-1.5 text-left transition sm:min-h-[5.25rem] sm:p-2 ${
        disabled ? "cursor-not-allowed opacity-40" : "hover:bg-cyan-50/35"
      } ${inRange ? "bg-cyan-500/10" : ""}`}
      aria-label={`Select ${iso}`}
    >
      <span className="text-xs font-semibold tabular-nums text-slate-800 sm:text-sm">{day}</span>
      {isStart || isEnd ? (
        <span
          className={`mt-auto inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
            isStart ? "bg-cyan-600 text-white" : "bg-emerald-600 text-white"
          }`}
        >
          {isStart ? "From" : "To"}
        </span>
      ) : null}
    </button>
  );
}

