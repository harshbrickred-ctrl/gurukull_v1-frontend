import Image from "next/image";
import Link from "next/link";

import {
  getHomeworkForStudent,
  getExamsSorted,
} from "@/lib/demoData/parentAcademicDemo";
import type { DemoStudent } from "@/lib/demoData/parentPortal";

export function AcademicChildrenHub({ students }: { students: DemoStudent[] }) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-600">
        Academic views are <strong>per child</strong>: weekly timetable, homework,
        assessments & report cards, and an exam calendar with clash hints (demo).
      </p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 stagger">
        {students.map((s) => {
          const pending = getHomeworkForStudent(s.id).filter(
            (h) => h.status === "PENDING",
          ).length;
          const hasExamClash = getExamsSorted(s.id).some((e) => e.clashWith.length > 0);
          return (
            <Link
              key={s.id}
              href={`/parent/academic/student/${s.id}`}
              className="group glass-medium surface-lift flex overflow-hidden rounded-2xl border border-slate-900/10 outline-none ring-cyan-500/0 transition-[transform,box-shadow,ring-color] duration-200 focus-visible:ring-2 focus-visible:ring-cyan-500/40"
            >
              <div className="relative h-[5.25rem] w-20 shrink-0 sm:h-auto sm:min-h-[7rem] sm:w-24">
                <Image
                  src={s.photoUrl}
                  alt=""
                  fill
                  className="object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                  sizes="96px"
                  aria-hidden
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-4">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {s.fullName}
                </p>
                <p className="text-[11px] text-slate-500">
                  {s.classLabel} · Sec {s.sectionLabel}
                </p>
                <p className="mt-1 text-[11px] text-slate-600">
                  <span className="font-medium text-slate-800">{pending}</span>{" "}
                  open homework
                  {hasExamClash ? (
                    <>
                      {" "}
                      ·{" "}
                      <span className="font-medium text-amber-800">
                        Exam schedule clash
                      </span>
                    </>
                  ) : null}
                </p>
                <span className="text-xs font-semibold text-cyan-800 group-hover:underline">
                  Open academic hub →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
