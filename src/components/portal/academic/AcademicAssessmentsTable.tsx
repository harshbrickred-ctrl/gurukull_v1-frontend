import { formatInvoiceDate } from "@/lib/demoData/parentPortal";
import { getAssessmentsForStudent } from "@/lib/demoData/parentAcademicDemo";

export function AcademicAssessmentsTable({ studentId }: { studentId: string }) {
  const rows = getAssessmentsForStudent(studentId);

  if (rows.length === 0) {
    return (
      <p className="text-sm text-slate-600">No assessment rows in this demo set.</p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-900/10">
      <table className="w-full min-w-[28rem] text-left text-sm">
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
          {rows.map((r) => (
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
        </tbody>
      </table>
    </div>
  );
}
