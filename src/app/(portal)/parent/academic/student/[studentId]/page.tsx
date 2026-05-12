import Link from "next/link";
import { notFound } from "next/navigation";

import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import {
  getAssessmentsForStudent,
  getHomeworkForStudent,
  getExamsSorted,
} from "@/lib/demoData/parentAcademicDemo";
import { findStudent } from "@/lib/demoData/parentPortal";

const cards = (studentId: string) =>
  [
    {
      href: `/parent/academic/student/${studentId}/timetable`,
      title: "Weekly timetable",
      body: "Week view · periods, room, teacher short name.",
    },
    {
      href: `/parent/academic/student/${studentId}/homework`,
      title: "Homework & assignments",
      body: "Due dates, subject, submitted / pending, attachment placeholders.",
    },
    {
      href: `/parent/academic/student/${studentId}/assessments`,
      title: "Assessments & report cards",
      body: "Past terms · grades or remarks · download placeholder.",
    },
    {
      href: `/parent/academic/student/${studentId}/exams`,
      title: "Exam calendar",
      body: "Unit tests, mid-term, final · clash-aware list.",
    },
  ] as const;

export default async function AcademicStudentOverviewPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const student = findStudent(studentId);
  if (!student) notFound();

  const hw = getHomeworkForStudent(studentId);
  const pending = hw.filter((h) => h.status === "PENDING").length;
  const clash = getExamsSorted(studentId).some((e) => e.clashWith.length > 0);
  const terms = new Set(getAssessmentsForStudent(studentId).map((a) => a.termLabel)).size;

  return (
    <PortalPageChrome
      title="Academic overview"
      description={`${student.fullName} — jump to a section. Everything below is scoped to this student (demo).`}
    >
      <div className="mb-4 grid gap-2 rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-xs text-slate-700 sm:grid-cols-3">
        <p>
          <span className="font-semibold text-slate-900">{hw.length}</span> homework
          items ·{" "}
          <span className="font-semibold text-amber-900">{pending}</span> pending
        </p>
        <p>
          <span className="font-semibold text-slate-900">{terms}</span> report term
          {terms === 1 ? "" : "s"} on file (demo)
        </p>
        <p>
          Exams:{" "}
          {clash ? (
            <span className="font-semibold text-rose-800">clash flagged</span>
          ) : (
            <span className="font-semibold text-emerald-800">no overlap in demo</span>
          )}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {cards(studentId).map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 transition hover:border-cyan-400/35"
          >
            <p className="text-sm font-semibold text-slate-900">{c.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{c.body}</p>
            <span className="mt-3 inline-block text-xs font-semibold text-cyan-800">
              Open →
            </span>
          </Link>
        ))}
      </div>
    </PortalPageChrome>
  );
}
