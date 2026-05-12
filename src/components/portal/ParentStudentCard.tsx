import Image from "next/image";
import type { CSSProperties } from "react";

import type { DemoStudent } from "@/lib/demoData/parentPortal";

type ParentStudentCardProps = {
  student: DemoStudent;
  priority?: boolean;
  /** Stagger entrance when listing multiple cards (0-based). */
  enterIndex?: number;
};

const rows: Array<{ label: string; value: (s: DemoStudent) => string }> = [
  { label: "Age", value: (s) => `${s.ageYears} yrs` },
  { label: "Class", value: (s) => s.classLabel },
  { label: "Section", value: (s) => s.sectionLabel },
  { label: "Roll no.", value: (s) => s.rollNo },
];

/** Indian passport photo proportion 35×45 mm → tight portrait window. */
const PASSPORT_ASPECT = "aspect-[35/45]";

export function ParentStudentCard({
  student,
  priority = false,
  enterIndex = 0,
}: ParentStudentCardProps) {
  const enterStyle = {
    "--parent-student-card-delay": `${enterIndex * 75}ms`,
  } as CSSProperties;

  return (
    <article
      tabIndex={0}
      className="group surface-lift relative overflow-hidden rounded-2xl outline-none ring-cyan-500/0 transition-[box-shadow,transform,ring-color] duration-300 focus-visible:ring-2 focus-visible:ring-cyan-500/40"
    >
      <div
        style={enterStyle}
        className="parent-student-card-enter glass-medium relative flex flex-col overflow-hidden rounded-2xl border border-slate-900/10 sm:flex-row sm:items-stretch"
      >
      {/* Passport column — soft “form” panel */}
      <div className="relative flex flex-col items-center justify-center border-b border-slate-900/10 bg-gradient-to-b from-slate-100/90 via-white to-slate-50/80 px-5 py-6 sm:w-[9.5rem] sm:flex-shrink-0 sm:border-b-0 sm:border-r sm:border-slate-900/10 sm:py-5">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: `radial-gradient(rgba(15, 23, 42, 0.06) 1px, transparent 1px)`,
            backgroundSize: "10px 10px",
          }}
          aria-hidden
        />

        <div className="relative z-[1] flex flex-col items-center">
          {/* Double-frame mount (passport / school-ID look) */}
          <div
            className="rounded-[3px] bg-white p-1 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_8px_24px_-4px_rgba(15,23,42,0.12),0_0_0_1px_rgba(15,23,42,0.1)] ring-1 ring-slate-900/[0.08] motion-safe:transition-[box-shadow,transform,ring-color] motion-safe:duration-300 group-hover:shadow-[0_1px_0_rgba(255,255,255,0.95)_inset,0_12px_28px_-6px_rgba(15,23,42,0.14),0_0_0_1px_rgba(6,182,212,0.22)] group-hover:ring-cyan-500/25 group-focus-visible:ring-cyan-400/30"
          >
            <div
              className={`relative ${PASSPORT_ASPECT} w-[6.75rem] overflow-hidden rounded-[1px] bg-slate-200 sm:w-[6.25rem]`}
            >
              <Image
                src={student.photoUrl}
                alt={`Passport-style photograph of ${student.fullName}`}
                fill
                sizes="112px"
                className="object-cover object-[50%_15%] motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-reduce:transition-none group-hover:scale-[1.04] group-focus-visible:scale-[1.02]"
                priority={priority}
              />
              {/* Subtle head-room crop guide (vignette bottom) */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-900/[0.07]"
                aria-hidden
              />
            </div>
          </div>

          <p className="mt-3 max-w-[9rem] text-center font-mono text-[9px] leading-snug tracking-wide text-slate-500">
            <span className="block text-[8px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Admission
            </span>
            {student.admissionNo}
          </p>
        </div>
      </div>

      {/* Details */}
      <div className="relative flex min-w-0 flex-1 flex-col gap-3 p-4 sm:py-5">
        <div
          className="absolute left-4 right-4 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent opacity-0 motion-safe:transition-opacity motion-safe:duration-300 group-hover:opacity-100 sm:left-0 sm:right-4"
          aria-hidden
        />

        <header className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Linked student
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
            {student.fullName}
          </h2>
        </header>

        <ul
          className="list-none space-y-2.5 text-sm"
          aria-label="Student details"
        >
          {rows.map(({ label, value }) => (
            <li
              key={label}
              className="flex items-baseline justify-between gap-3 rounded-lg px-0.5 py-1.5 motion-safe:transition-colors motion-safe:duration-200 group-hover:bg-slate-900/[0.02]"
            >
              <span className="text-xs font-medium text-slate-500">{label}</span>
              <span className="text-right font-semibold tabular-nums text-slate-900">
                {value(student)}
              </span>
            </li>
          ))}
        </ul>
      </div>
      </div>
    </article>
  );
}
