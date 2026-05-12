"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

import { findTeacherClass, getRosterForClass } from "@/lib/demoData/teacherPortalDemo";
import {
  countMarks,
  formatDateLong,
  getMarksForClassDate,
  setBulkMarks,
  type AttendanceMark,
} from "@/lib/demoData/teacherAttendanceDemo";
import { DEMO_TODAY_ISO } from "@/lib/demoData/parentPortal";

const MARKS: AttendanceMark[] = ["PRESENT", "ABSENT", "LATE"];

function pill(mark: AttendanceMark) {
  const map: Record<AttendanceMark, string> = {
    PRESENT: "bg-emerald-500/12 text-emerald-950 ring-emerald-500/25",
    ABSENT: "bg-rose-500/12 text-rose-950 ring-rose-500/25",
    LATE: "bg-amber-500/12 text-amber-950 ring-amber-500/25",
  };
  const label: Record<AttendanceMark, string> = {
    PRESENT: "Present",
    ABSENT: "Absent",
    LATE: "Late",
  };
  return { className: map[mark], label: label[mark] };
}

export function TeacherAttendanceSheet({ classId }: { classId: string }) {
  const cls = findTeacherClass(classId);
  const roster = getRosterForClass(classId);

  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  const [dateISO, setDateISO] = useState(DEMO_TODAY_ISO);
  const [marks, setMarks] = useState<Record<string, AttendanceMark>>({});

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-teacher-attendance-update", bump);
    setReady(true);
    return () =>
      window.removeEventListener("gurukull-teacher-attendance-update", bump);
  }, []);

  useEffect(() => {
    if (!ready) return;
    setMarks(getMarksForClassDate(classId, dateISO));
  }, [classId, dateISO, tick, ready]);

  const stats = useMemo(() => countMarks(marks), [marks]);
  const total = roster.length;
  const unmarked = Math.max(0, total - stats.totalMarked);

  if (!cls) return null;

  useEffect(() => {
    if (!ready) return;
    if (unmarked <= 0) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Chrome requires returnValue to be set.
      e.returnValue = "";
      return "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [ready, unmarked]);

  function setAllPresent() {
    const next: Record<string, AttendanceMark> = {};
    for (const s of roster) next[s.id] = "PRESENT";
    setBulkMarks(classId, dateISO, next);
  }

  function markRemainingPresent() {
    const next: Record<string, AttendanceMark> = { ...marks };
    for (const s of roster) {
      if (!next[s.id]) next[s.id] = "PRESENT";
    }
    setBulkMarks(classId, dateISO, next);
  }

  function setOne(studentId: string, mark: AttendanceMark) {
    const next = { ...marks, [studentId]: mark };
    setBulkMarks(classId, dateISO, next);
  }

  return (
    <div className="space-y-4">
      {ready && unmarked > 0 ? (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-950">
          <p className="font-semibold">
            {unmarked} student{unmarked === 1 ? "" : "s"} unmarked
          </p>
          <p className="mt-1 text-xs text-amber-950/80">
            If you leave or reload now, you may forget to complete attendance. You&apos;ll
            see a warning on refresh/close until all students are marked.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={markRemainingPresent}
              className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
            >
              Mark remaining Present
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirm("Leave this page with unmarked students?")) {
                  window.history.back();
                }
              }}
              className="rounded-xl border border-amber-700/30 bg-white/60 px-4 py-2 text-xs font-semibold text-amber-950 hover:bg-white"
            >
              Leave anyway
            </button>
          </div>
        </div>
      ) : null}

      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Attendance sheet
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {cls.classLabel} · Section {cls.sectionLabel}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {ready ? (
                <>
                  {formatDateLong(dateISO)} · Marked{" "}
                  <strong className="text-slate-900">{stats.totalMarked}</strong> /{" "}
                  {total}
                </>
              ) : (
                "Loading…"
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <label className="block">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Date
              </span>
              <input
                type="date"
                value={dateISO}
                onChange={(e) => setDateISO(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
              />
            </label>
            <button
              type="button"
              onClick={setAllPresent}
              className="h-[42px] rounded-xl border border-slate-900/10 bg-white/70 px-4 text-xs font-semibold text-slate-700 transition hover:border-emerald-500/30 hover:bg-emerald-50"
            >
              Mark all present
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-emerald-950 ring-1 ring-emerald-500/25">
            Present: <strong>{stats.present}</strong>
          </span>
          <span className="rounded-full bg-rose-500/10 px-3 py-1 text-rose-950 ring-1 ring-rose-500/25">
            Absent: <strong>{stats.absent}</strong>
          </span>
          <span className="rounded-full bg-amber-500/10 px-3 py-1 text-amber-950 ring-1 ring-amber-500/25">
            Late: <strong>{stats.late}</strong>
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white/60">
        <div className="grid grid-cols-12 gap-2 border-b border-slate-900/10 bg-slate-50/80 px-4 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          <div className="col-span-6 sm:col-span-5">Student</div>
          <div className="col-span-2 sm:col-span-1">Roll</div>
          <div className="col-span-4 sm:col-span-6 text-right sm:text-left">
            Mark
          </div>
        </div>
        <ul className="divide-y divide-slate-900/10">
          {roster.map((s) => {
            const cur = marks[s.id];
            return (
              <li
                key={s.id}
                className="grid grid-cols-12 items-center gap-2 px-4 py-3 hover:bg-slate-50/60"
              >
                <div className="col-span-6 flex min-w-0 items-center gap-3 sm:col-span-5">
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-slate-900/10 bg-slate-100">
                    <Image
                      src={s.photoUrl}
                      alt=""
                      fill
                      sizes="40px"
                      className="object-cover object-top"
                      aria-hidden
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {s.fullName}
                    </p>
                    {cur ? (
                      <span
                        className={`mt-0.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${pill(cur).className}`}
                      >
                        {pill(cur).label}
                      </span>
                    ) : (
                      <span className="mt-0.5 inline-flex text-[10px] text-slate-400">
                        Not marked
                      </span>
                    )}
                  </div>
                </div>

                <div className="col-span-2 font-mono text-xs text-slate-600 sm:col-span-1">
                  {s.rollNo}
                </div>

                <div className="col-span-4 flex flex-wrap justify-end gap-1.5 sm:col-span-6 sm:justify-start">
                  {MARKS.map((m) => {
                    const active = cur === m;
                    const p = pill(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setOne(s.id, m)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ring-1 transition ${
                          active
                            ? `${p.className} ring-current/0`
                            : "bg-white text-slate-600 ring-slate-900/10 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="text-[11px] text-slate-500">
        Demo: attendance is stored in this browser only.
      </p>
    </div>
  );
}

