"use client";

import { formatInvoiceDate } from "@/lib/demoData/parentPortal";
import { getAssessmentsForStudent, type DemoAssessmentRow } from "@/lib/demoData/parentAcademicDemo";
import { useMemo, useState } from "react";

function extractAcademicYear(termLabel: string): string | null {
  const m = termLabel.match(/(\d{4}–\d{2})/);
  return m ? m[1] : null;
}

function uniq<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

export function StudentReportCardsExperience({ studentId }: { studentId: string }) {
  const all = useMemo(() => getAssessmentsForStudent(studentId), [studentId]);

  const years = useMemo(() => {
    const ys = all.map((r) => extractAcademicYear(r.termLabel)).filter(Boolean) as string[];
    return uniq(ys).sort((a, b) => b.localeCompare(a));
  }, [all]);

  const defaultYear = years[0] ?? "ALL";
  const [year, setYear] = useState<string>(defaultYear);

  const rows = useMemo(() => {
    if (year === "ALL") return all;
    return all.filter((r) => extractAcademicYear(r.termLabel) === year);
  }, [all, year]);

  if (all.length === 0) {
    return <p className="text-sm text-slate-600">No report card rows in this demo set.</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-xs text-slate-600">
          Term-wise grades or remarks. Use the year filter to switch between previous years and the current year (demo).
        </p>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Year
          </span>
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="rounded-lg border border-slate-900/10 bg-white px-3 py-2 text-sm"
          >
            <option value="ALL">All</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-900/10">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-900/10 bg-slate-50/90 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-3 py-2">Term</th>
              <th className="px-3 py-2">Subject</th>
              <th className="px-3 py-2">Grade / remark</th>
              <th className="px-3 py-2">Issued</th>
              <th className="px-3 py-2 text-right">Report</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900/10 bg-white/70">
            {rows.map((r: DemoAssessmentRow) => (
              <tr key={r.id} className="hover:bg-slate-50/80">
                <td className="whitespace-nowrap px-3 py-2.5 text-xs text-slate-700">
                  {r.termLabel}
                </td>
                <td className="px-3 py-2.5 font-medium text-slate-900">{r.subject}</td>
                <td className="px-3 py-2.5 text-xs text-slate-700">{r.gradeOrRemark}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-xs text-slate-500">
                  {formatInvoiceDate(r.issuedOn)}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    type="button"
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-cyan-800 transition hover:border-cyan-300 hover:bg-cyan-50"
                    title="Not available in demo"
                  >
                    Download (demo)
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-10 text-center text-sm text-slate-600">
                  No rows for this year.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

