import { formatInvoiceDate } from "@/lib/demoData/parentPortal";
import { examTypeLabel, getExamsSorted } from "@/lib/demoData/parentAcademicDemo";

export function AcademicExamList({ studentId }: { studentId: string }) {
  const exams = getExamsSorted(studentId);

  if (exams.length === 0) {
    return <p className="text-sm text-slate-600">No exams in this demo set.</p>;
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-600">
        Sorted by date. Overlapping sessions on the <strong>same calendar day</strong>{" "}
        are flagged as clashes (demo rule).
      </p>
      <ul className="divide-y divide-slate-900/10 rounded-xl border border-slate-900/10 bg-white/60">
        {exams.map((ex) => (
          <li
            key={ex.id}
            className={`flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:justify-between ${
              ex.clashWith.length > 0 ? "bg-rose-500/[0.06]" : ""
            }`}
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-slate-800/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700">
                  {examTypeLabel(ex.type)}
                </span>
                {ex.clashWith.length > 0 ? (
                  <span className="rounded-md bg-rose-600/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-900 ring-1 ring-rose-500/30">
                    Clash
                  </span>
                ) : null}
              </div>
              <p className="text-sm font-semibold text-slate-900">{ex.label}</p>
              <p className="text-xs text-slate-600">
                {formatInvoiceDate(ex.dateISO)} · {ex.startHHMM}–{ex.endHHMM} ·{" "}
                {ex.room}
              </p>
              {ex.clashWith.length > 0 ? (
                <p className="text-[11px] font-medium text-rose-900">
                  Overlaps with:{" "}
                  {ex.clashWith.map((c) => c.label).join(" · ")}
                </p>
              ) : null}
            </div>
            <p className="shrink-0 text-xs font-medium text-slate-500">{ex.subject}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
