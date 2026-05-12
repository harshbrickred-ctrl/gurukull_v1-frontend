"use client";

import {
  ATTENDANCE_ACADEMIC_YEAR_LABEL,
  buildMonthGrid,
  currentMonthStat,
  defaultCalendarCursor,
  shiftMonth,
  yearAttendancePercent,
  yearMonthStats,
  type DayMark,
} from "@/lib/demoData/parentAttendanceCalendar";
import {
  DEMO_TODAY_ISO,
  formatInvoiceDate,
  type DemoStudent,
} from "@/lib/demoData/parentPortal";
import { ChevronLeft, ChevronRight, Printer } from "lucide-react";
import Image from "next/image";
import { useCallback, useMemo, useRef, useState } from "react";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

const LEGEND_SWATCHES: Array<{ mark: DayMark; swatch: string }> = [
  { mark: "PRESENT", swatch: "bg-emerald-500" },
  { mark: "LATE", swatch: "bg-amber-400" },
  { mark: "ABSENT", swatch: "bg-rose-500" },
  { mark: "WEEKEND", swatch: "bg-slate-200" },
  { mark: "HOLIDAY", swatch: "bg-slate-400" },
  {
    mark: "FUTURE",
    swatch: "border border-dashed border-slate-300 bg-slate-50",
  },
];

const markStyles: Record<
  DayMark,
  { className: string; label: string }
> = {
  PRESENT: {
    className:
      "bg-emerald-500 text-white shadow-sm ring-1 ring-emerald-600/30 hover:bg-emerald-600",
    label: "Present",
  },
  LATE: {
    className:
      "bg-amber-400 text-amber-950 shadow-sm ring-1 ring-amber-500/40 hover:bg-amber-500",
    label: "Late",
  },
  ABSENT: {
    className:
      "bg-rose-500 text-white shadow-sm ring-1 ring-rose-600/30 hover:bg-rose-600",
    label: "Absent",
  },
  WEEKEND: {
    className: "bg-slate-200/70 text-slate-500",
    label: "Weekend",
  },
  HOLIDAY: {
    className: "bg-slate-300/80 text-slate-600",
    label: "Holiday",
  },
  FUTURE: {
    className:
      "border border-dashed border-slate-200 bg-slate-50/90 text-slate-400",
    label: "Upcoming",
  },
};

type ParentAttendanceExperienceProps = {
  students: DemoStudent[];
  /** Shown above the read-only strip when `students.length === 1` (e.g. student portal vs parent). */
  singleStudentHeading?: string;
};

export function ParentAttendanceExperience({
  students,
  singleStudentHeading = "Attendance overview",
}: ParentAttendanceExperienceProps) {
  const initial = defaultCalendarCursor();
  const [selectedId, setSelectedId] = useState(students[0]?.id ?? "");
  const [cursor, setCursor] = useState(initial);
  const calendarRef = useRef<HTMLDivElement>(null);

  const selected = students.find((s) => s.id === selectedId) ?? students[0];

  const grid = useMemo(
    () => (selected ? buildMonthGrid(cursor.y, cursor.m0, selected.id) : []),
    [selected, cursor.y, cursor.m0],
  );

  const monthTitle = useMemo(
    () =>
      new Date(cursor.y, cursor.m0, 1).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      }),
    [cursor.y, cursor.m0],
  );

  const monthStat = useMemo(
    () => (selected ? currentMonthStat(selected.id, cursor.y, cursor.m0) : null),
    [selected, cursor.y, cursor.m0],
  );

  const yearStats = useMemo(
    () => (selected ? yearMonthStats(selected.id) : []),
    [selected],
  );

  const yearPct = selected ? yearAttendancePercent(selected.id) : 0;

  const goPrev = useCallback(() => {
    const n = shiftMonth(cursor.y, cursor.m0, -1);
    if (n) setCursor(n);
  }, [cursor]);

  const goNext = useCallback(() => {
    const n = shiftMonth(cursor.y, cursor.m0, 1);
    if (n) setCursor(n);
  }, [cursor]);

  const canPrev = shiftMonth(cursor.y, cursor.m0, -1) != null;
  const canNext = shiftMonth(cursor.y, cursor.m0, 1) != null;

  const selectChild = (id: string) => {
    setSelectedId(id);
    setCursor(defaultCalendarCursor());
    calendarRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const printSummary = () => {
    window.print();
  };

  if (!selected) {
    return (
      <p className="text-sm text-slate-600">No linked students for attendance.</p>
    );
  }

  return (
    <div className="space-y-8 print:space-y-4">
      {students.length > 1 ? (
        <section aria-label="Students">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Select a child
            </h3>
            <p className="text-xs text-slate-500">
              Academic year {ATTENDANCE_ACADEMIC_YEAR_LABEL} · Demo calendar
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 stagger">
            {students.map((s) => {
              const yp = yearAttendancePercent(s.id);
              const active = s.id === selected.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectChild(s.id)}
                  aria-pressed={active}
                  className={`group glass-medium surface-lift flex w-full text-left motion-safe:transition-[transform,box-shadow,ring-color] motion-safe:duration-200 ${
                    active
                      ? "ring-2 ring-cyan-500/50 ring-offset-2 ring-offset-slate-50"
                      : "ring-0 ring-offset-0"
                  } rounded-2xl border border-slate-900/10 p-4 outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40`}
                >
                  <div className="relative mr-3 h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-900/10 bg-slate-100">
                    <Image
                      src={s.photoUrl}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover object-top motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105"
                      aria-hidden
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {s.fullName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {s.classLabel} · Sec {s.sectionLabel} · Roll {s.rollNo}
                    </p>
                    <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="text-2xl font-semibold tabular-nums text-slate-900">
                        {yp}%
                      </span>
                      <span className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                        Year to date
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : selected ? (
        <section aria-label="Student profile">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              {singleStudentHeading}
            </h3>
            <p className="text-xs text-slate-500">
              Academic year {ATTENDANCE_ACADEMIC_YEAR_LABEL} · Demo calendar
            </p>
          </div>
          <div className="glass-medium surface-lift flex max-w-xl rounded-2xl border border-slate-900/10 p-4">
            <div className="relative mr-3 h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-900/10 bg-slate-100">
              <Image
                src={selected.photoUrl}
                alt=""
                fill
                sizes="48px"
                className="object-cover object-top"
                aria-hidden
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{selected.fullName}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {selected.classLabel} · Sec {selected.sectionLabel} · Roll {selected.rollNo}
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-2xl font-semibold tabular-nums text-slate-900">
                  {yearPct}%
                </span>
                <span className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                  Year to date
                </span>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section
        ref={calendarRef}
        aria-label="Attendance calendar and year summary"
        className="scroll-mt-4 print:break-inside-avoid"
      >
        <div className="mb-4 rounded-xl border border-slate-900/10 bg-white/40 px-3 py-2.5 lg:hidden">
          <p className="text-sm font-semibold text-slate-900">{selected.fullName}</p>
          <p className="text-[11px] text-slate-600">
            Calendar and year table stack on small screens; side‑by‑side from large
            breakpoints.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-0 lg:divide-x lg:divide-slate-900/10">
          {/* Left: month calendar — centered, scales with column width */}
          <div className="min-w-0 space-y-4 lg:pr-6">
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 text-center sm:text-left">
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Month calendar
                </h3>
                <p className="text-sm font-semibold text-slate-900 lg:hidden">
                  {selected.fullName}
                </p>
                <p className="mt-0.5 hidden text-sm font-semibold text-slate-900 lg:block">
                  {monthTitle}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-600 lg:text-xs">
                  <span className="lg:hidden">{monthTitle} · </span>
                  {monthStat ? (
                    monthStat.schoolDays === 0 ? (
                      <span className="font-medium text-slate-500">
                        No completed school days in this month yet
                      </span>
                    ) : (
                      <>
                        <span className="font-semibold text-slate-800">
                          {monthStat.percent}%
                        </span>{" "}
                        · P {monthStat.present} · L {monthStat.late} · A{" "}
                        {monthStat.absent}
                      </>
                    )
                  ) : null}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-end print:hidden">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={!canPrev}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-900/15 bg-white/90 text-slate-700 shadow-sm transition enabled:hover:border-cyan-500/30 enabled:hover:bg-white disabled:opacity-40"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={!canNext}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-900/15 bg-white/90 text-slate-700 shadow-sm transition enabled:hover:border-cyan-500/30 enabled:hover:bg-white disabled:opacity-40"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCursor(defaultCalendarCursor())}
                  className="rounded-lg border border-slate-900/15 bg-white/90 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-cyan-500/30 hover:bg-white"
                >
                  This month
                </button>
              </div>
            </div>

            <div className="flex w-full flex-col items-center gap-4">
              <div className="flex w-full max-w-xl flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] font-medium uppercase tracking-wide text-slate-500 sm:text-[11px]">
                {LEGEND_SWATCHES.map(({ mark, swatch }) => (
                  <span key={mark} className="inline-flex items-center gap-1.5">
                    <span
                      className={`inline-block h-3 w-3 shrink-0 rounded-sm ${swatch}`}
                      aria-hidden
                    />
                    {markStyles[mark].label}
                  </span>
                ))}
              </div>

              <div className="glass-medium mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-slate-900/10 p-3 shadow-sm sm:max-w-2xl sm:p-4 lg:mx-0 lg:max-w-none lg:px-6 lg:py-5">
                <div
                  className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500 sm:gap-2 sm:text-xs"
                  role="row"
                >
                  {WEEKDAY_LABELS.map((d) => (
                    <div key={d} className="py-1" role="columnheader">
                      {d}
                    </div>
                  ))}
                </div>
                <div
                  className="mt-1.5 grid grid-cols-7 gap-1.5 sm:mt-2 sm:gap-2"
                  role="grid"
                  aria-label={`Calendar for ${monthTitle}`}
                >
                  {grid.map((cell, i) => {
                    if (cell.kind === "empty") {
                      return (
                        <div
                          key={`e-${i}`}
                          className="aspect-square rounded-lg bg-transparent"
                        />
                      );
                    }
                    const st = markStyles[cell.mark];
                    return (
                      <div
                        key={cell.iso}
                        role="gridcell"
                        title={`${cell.iso}: ${st.label}`}
                        className={`flex aspect-square min-h-[2.25rem] items-center justify-center rounded-lg text-xs font-semibold tabular-nums motion-safe:transition-transform motion-safe:duration-150 sm:min-h-[2.5rem] sm:text-sm ${st.className} ${cell.mark === "FUTURE" ? "" : "motion-safe:hover:scale-[1.04]"}`}
                      >
                        {cell.day}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right: academic year table */}
          <div className="min-w-0 space-y-3 lg:pl-6 print:break-inside-avoid">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Year overview
                </h3>
                <p className="mt-0.5 hidden text-sm font-semibold text-slate-900 lg:block">
                  {selected.fullName}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {ATTENDANCE_ACADEMIC_YEAR_LABEL} · Through{" "}
                  {formatInvoiceDate(DEMO_TODAY_ISO)}. Weekends & holidays excluded
                  from %.
                </p>
              </div>
              <button
                type="button"
                onClick={printSummary}
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-900/15 bg-white/90 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm transition hover:border-cyan-500/30 hover:bg-white print:hidden"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden />
                Print
              </button>
            </div>

            <div className="glass-medium overflow-hidden rounded-xl border border-slate-900/10">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[17rem] text-left text-xs">
                  <thead className="border-b border-slate-900/10 bg-white/70">
                    <tr className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                      <th className="px-2 py-2">Month</th>
                      <th className="px-2 py-2 text-right">Days</th>
                      <th className="px-2 py-2 text-right">P</th>
                      <th className="px-2 py-2 text-right">L</th>
                      <th className="px-2 py-2 text-right">A</th>
                      <th className="px-2 py-2 text-right">%</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/10">
                    {yearStats.map((row) => (
                      <tr
                        key={row.key}
                        className="motion-safe:transition-colors hover:bg-slate-50/80"
                      >
                        <td className="px-2 py-1.5 font-medium text-slate-900">
                          {row.label}
                        </td>
                        <td className="px-2 py-1.5 text-right tabular-nums text-slate-700">
                          {row.schoolDays}
                        </td>
                        <td className="px-2 py-1.5 text-right tabular-nums text-emerald-800">
                          {row.present}
                        </td>
                        <td className="px-2 py-1.5 text-right tabular-nums text-amber-800">
                          {row.late}
                        </td>
                        <td className="px-2 py-1.5 text-right tabular-nums text-rose-800">
                          {row.absent}
                        </td>
                        <td className="px-2 py-1.5 text-right text-sm font-semibold tabular-nums text-slate-900">
                          {row.percent == null ? "—" : `${row.percent}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t-2 border-slate-900/15 bg-gradient-to-r from-cyan-500/10 via-white to-violet-500/10">
                    <tr>
                      <td className="px-2 py-2.5 text-xs font-semibold text-slate-900">
                        Year
                      </td>
                      <td className="px-2 py-2.5 text-right text-xs font-semibold tabular-nums text-slate-800">
                        {yearStats.reduce((s, r) => s + r.schoolDays, 0)}
                      </td>
                      <td className="px-2 py-2.5 text-right text-xs font-semibold tabular-nums text-emerald-900">
                        {yearStats.reduce((s, r) => s + r.present, 0)}
                      </td>
                      <td className="px-2 py-2.5 text-right text-xs font-semibold tabular-nums text-amber-900">
                        {yearStats.reduce((s, r) => s + r.late, 0)}
                      </td>
                      <td className="px-2 py-2.5 text-right text-xs font-semibold tabular-nums text-rose-900">
                        {yearStats.reduce((s, r) => s + r.absent, 0)}
                      </td>
                      <td className="px-2 py-2.5 text-right text-base font-bold tabular-nums text-slate-900">
                        {yearPct}%
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
