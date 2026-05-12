import Link from "next/link";
import { notFound } from "next/navigation";

import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import {
  classTitle,
  findTeacherClass,
  teacherScheduleSummary,
} from "@/lib/demoData/teacherPortalDemo";

export function generateStaticParams() {
  // Only class-teacher sections get a detail page in this scaffold.
  return [{ classId: "cls_8B" }];
}

export default async function TeacherClassDetailPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;
  const cls = findTeacherClass(classId);
  if (!cls || !cls.isClassTeacher) notFound();

  const summary = teacherScheduleSummary().filter(
    (r) => r.classLabel === cls.classLabel && r.sectionLabel === cls.sectionLabel,
  );

  return (
    <PortalPageChrome
      title={classTitle(cls)}
      description="Class-teacher view: quick info and your periods for this section (demo scaffold)."
    >
      <div className="mb-4 text-sm">
        <Link
          href="/teacher/classes"
          className="font-semibold text-cyan-800 underline-offset-2 hover:underline"
        >
          ← Back to my classes
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Class teacher
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            You are responsible for attendance, parent coordination, and class notices.
          </p>
          <p className="mt-2 text-xs text-slate-600">
            This page is a scaffold; we’ll add roster, circulars, and action logs later.
          </p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Section overview (demo)
          </p>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
            <div>
              <dt className="text-slate-500">Base room band</dt>
              <dd className="font-semibold text-slate-900">{cls.roomBase}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Homeroom</dt>
              <dd className="font-semibold text-slate-900">B-201</dd>
            </div>
            <div>
              <dt className="text-slate-500">Strength</dt>
              <dd className="font-semibold text-slate-900">38</dd>
            </div>
            <div>
              <dt className="text-slate-500">Class rep</dt>
              <dd className="font-semibold text-slate-900">Arjun P.</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="mt-10 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Your periods with this class (week summary)
        </h3>
        {summary.length === 0 ? (
          <p className="text-sm text-slate-600">
            No periods found for this section in the demo timetable.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-900/10 bg-white/60">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-900/10 bg-slate-50/90 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-2">Day</th>
                  <th className="px-3 py-2">Period</th>
                  <th className="px-3 py-2">Subject</th>
                  <th className="px-3 py-2">Room</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/10 bg-white/70">
                {summary.map((r, idx) => (
                  <tr key={`${r.weekday}-${r.periodNo}-${idx}`} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 text-xs text-slate-700">{r.weekday}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-700">
                      P{r.periodNo}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{r.subject}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">{r.room}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PortalPageChrome>
  );
}

