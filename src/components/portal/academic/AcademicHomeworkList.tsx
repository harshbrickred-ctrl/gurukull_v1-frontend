"use client";

import { useEffect, useMemo, useState } from "react";

import { getHomeworkForStudent } from "@/lib/demoData/parentAcademicDemo";
import { formatInvoiceDate, findStudent } from "@/lib/demoData/parentPortal";
import { readTeacherHomework } from "@/lib/demoData/teacherHomeworkDemo";
import { findTeacherClassByLabelSection } from "@/lib/demoData/teacherPortalDemo";

export function AcademicHomeworkList({ studentId }: { studentId: string }) {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-teacher-homework-update", bump);
    setReady(true);
    return () =>
      window.removeEventListener("gurukull-teacher-homework-update", bump);
  }, []);

  const items = useMemo(() => {
    const seed = getHomeworkForStudent(studentId).map((hw) => ({
      ...hw,
      source: "seed" as const,
    }));

    if (!ready) {
      return [...seed].sort((a, b) => a.dueOn.localeCompare(b.dueOn));
    }

    const student = findStudent(studentId);
    const classId = student
      ? findTeacherClassByLabelSection(student.classLabel, student.sectionLabel)?.id
      : undefined;

    const pushed =
      classId != null
        ? readTeacherHomework()
            .filter((p) => p.classId === classId)
            .map((p) => ({
              id: `teacher_${p.id}`,
              title: p.title,
              subject: p.subject,
              dueOn: p.dueOn,
              status: "PENDING" as const,
              attachmentCount: p.attachments.length,
              source: "teacher" as const,
            }))
        : [];

    return [...seed, ...pushed].sort((a, b) => a.dueOn.localeCompare(b.dueOn));
  }, [studentId, ready, tick]);

  if (!ready) {
    return (
      <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
        Loading homework…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-slate-600">No homework records in this demo set.</p>
    );
  }

  return (
    <ul className="divide-y divide-slate-900/10 rounded-xl border border-slate-900/10 bg-white/60">
      {items.map((hw) => (
        <li
          key={hw.id}
          className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900">{hw.title}</p>
            <p className="mt-0.5 text-xs text-slate-500">{hw.subject}</p>
            <p className="mt-1 text-xs text-slate-600">
              Due <strong>{formatInvoiceDate(hw.dueOn)}</strong>
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {"source" in hw && hw.source === "teacher" ? (
              <span className="inline-flex rounded-full bg-cyan-500/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-950 ring-1 ring-cyan-500/25">
                Teacher posted
              </span>
            ) : null}
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${
                hw.status === "SUBMITTED"
                  ? "bg-emerald-500/12 text-emerald-900 ring-emerald-500/25"
                  : "bg-amber-500/12 text-amber-950 ring-amber-500/25"
              }`}
            >
              {hw.status === "SUBMITTED" ? "Submitted" : "Pending"}
            </span>
            <span
              className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-500"
              title="Attachments are illustrative in demo"
            >
              {hw.attachmentCount > 0
                ? `${hw.attachmentCount} file${hw.attachmentCount === 1 ? "" : "s"} (demo)`
                : "No attach. (demo)"}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
