import {
  ACADEMIC_WEEK_START_MONDAY_ISO,
  DEMO_PERIOD_SLOTS,
  DEMO_WEEKDAY_ORDER,
  formatWeekRangeLabel,
  getTimetableForStudent,
  weekdayShort,
  type DemoWeekday,
} from "@/lib/demoData/parentAcademicDemo";

export function AcademicTimetableWeek({ studentId }: { studentId: string }) {
  const timetable = getTimetableForStudent(studentId);
  if (!timetable) return null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs text-slate-600">
          Week of <strong className="text-slate-800">{formatWeekRangeLabel()}</strong>{" "}
          · Mon–Fri · Periods, room, teacher code (demo).
        </p>
        <p className="font-mono text-[10px] text-slate-500">
          anchor {ACADEMIC_WEEK_START_MONDAY_ISO}
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-900/10 bg-white/60">
        <table className="w-full min-w-[44rem] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-900/10 bg-slate-50/90">
              <th className="sticky left-0 z-[1] w-28 border-r border-slate-900/10 bg-slate-50/95 px-2 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500 backdrop-blur-sm">
                Period
              </th>
              {DEMO_WEEKDAY_ORDER.map((d: DemoWeekday) => (
                <th
                  key={d}
                  className="px-2 py-2 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500"
                >
                  {weekdayShort(d)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900/10">
            {DEMO_PERIOD_SLOTS.map((slot) => (
              <tr key={slot.periodNo} className="hover:bg-slate-50/60">
                <td className="sticky left-0 z-[1] border-r border-slate-900/10 bg-white/90 px-2 py-2 text-[10px] text-slate-600 backdrop-blur-sm">
                  <span className="font-semibold text-slate-800">P{slot.periodNo}</span>
                  <span className="mt-0.5 block font-mono text-[9px] text-slate-500">
                    {slot.startHHMM}–{slot.endHHMM}
                  </span>
                </td>
                {DEMO_WEEKDAY_ORDER.map((d) => {
                  const cell = timetable[d][slot.periodNo - 1];
                  return (
                    <td key={d} className="align-top px-2 py-2 text-[11px] text-slate-800">
                      {cell ? (
                        <div className="space-y-0.5">
                          <p className="font-semibold leading-snug text-slate-900">
                            {cell.subject}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {cell.room} · {cell.teacherShort}
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
