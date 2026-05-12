"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const segments = [
  { suffix: "", label: "Overview" },
  { suffix: "timetable", label: "Timetable" },
  { suffix: "homework", label: "Homework" },
  { suffix: "assessments", label: "Assessments" },
  { suffix: "exams", label: "Exams" },
] as const;

export function AcademicStudentSubnav({ studentId }: { studentId: string }) {
  const pathname = usePathname();
  const base = `/parent/academic/student/${studentId}`;

  return (
    <nav
      aria-label="Academic sections"
      className="flex flex-wrap gap-1.5 rounded-xl border border-slate-900/10 bg-white/50 p-1.5"
    >
      {segments.map(({ suffix, label }) => {
        const href = suffix ? `${base}/${suffix}` : base;
        const overviewActive = pathname === base;
        const subActive = suffix !== "" && pathname.startsWith(`${base}/${suffix}`);
        const active = suffix === "" ? overviewActive : subActive;
        return (
          <Link
            key={suffix || "overview"}
            href={href}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
              active
                ? "bg-cyan-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
