import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AcademicStudentSubnav } from "@/components/portal/academic/AcademicStudentSubnav";
import { hasAcademicDemo } from "@/lib/demoData/parentAcademicDemo";
import { demoParent, findStudent } from "@/lib/demoData/parentPortal";

export function generateStaticParams() {
  return demoParent.children.map((c) => ({ studentId: c.id }));
}

export default async function AcademicStudentLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const student = findStudent(studentId);
  if (!student || !hasAcademicDemo(studentId)) notFound();

  return (
    <div className="space-y-4">
      <div className="glass-medium flex flex-col gap-3 rounded-2xl border border-slate-900/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-900/10 bg-slate-100">
            <Image
              src={student.photoUrl}
              alt=""
              fill
              className="object-cover object-top"
              sizes="56px"
              aria-hidden
            />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Academic · this child
            </p>
            <p className="truncate text-base font-semibold text-slate-900">
              {student.fullName}
            </p>
            <p className="text-xs text-slate-600">
              {student.classLabel} · Section {student.sectionLabel} · Roll {student.rollNo}
            </p>
          </div>
        </div>
        <Link
          href="/parent/academic"
          className="shrink-0 self-start rounded-lg border border-slate-900/15 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-cyan-400/40 hover:text-cyan-900 sm:self-center"
        >
          ← Change child
        </Link>
      </div>
      <AcademicStudentSubnav studentId={studentId} />
      {children}
    </div>
  );
}
