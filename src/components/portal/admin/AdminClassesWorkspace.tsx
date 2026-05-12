"use client";

import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  adminClassDisplayTitle,
  adminSchoolClasses,
  type AdminSchoolClass,
} from "@/lib/demoData/adminClassesDemo";
import { readAdminStudents } from "@/lib/demoData/adminStudentsStore";

const CLASS_FILTER_OPTIONS = ["ALL", "Class 5", "Class 6", "Class 8"] as const;
const SECTION_FILTER_OPTIONS = ["ALL", "A", "B", "C"] as const;

type AdminClassGradeFilter = (typeof CLASS_FILTER_OPTIONS)[number];
type AdminClassSectionFilter = (typeof SECTION_FILTER_OPTIONS)[number];

function countKey(c: Pick<AdminSchoolClass, "classLabel" | "sectionLabel">): string {
  return `${c.classLabel}|${c.sectionLabel}`;
}

export function AdminClassesWorkspace() {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-students-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-admin-students-update", bump);
  }, []);

  const [q, setQ] = useState("");
  const [classFilter, setClassFilter] = useState<AdminClassGradeFilter>("ALL");
  const [sectionFilter, setSectionFilter] = useState<AdminClassSectionFilter>("ALL");

  const students = useMemo(() => (ready ? readAdminStudents() : []), [ready, tick]);

  const enrollByClassSection = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of students) {
      const k = `${s.classLabel}|${s.sectionLabel}`;
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return m;
  }, [students]);

  const overview = useMemo(() => {
    const total = adminSchoolClasses.length;
    const byGrade: Record<string, number> = {};
    for (const c of adminSchoolClasses) {
      byGrade[c.classLabel] = (byGrade[c.classLabel] ?? 0) + 1;
    }
    let withStudents = 0;
    let totalSeated = 0;
    for (const c of adminSchoolClasses) {
      const n = enrollByClassSection.get(countKey(c)) ?? 0;
      if (n > 0) withStudents++;
      totalSeated += n;
    }
    const distinctTeachers = new Set(adminSchoolClasses.map((c) => c.classTeacherName)).size;
    return { total, byGrade, withStudents, totalSeated, distinctTeachers };
  }, [enrollByClassSection]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return adminSchoolClasses
      .filter((c) => (classFilter === "ALL" ? true : c.classLabel === classFilter))
      .filter((c) => (sectionFilter === "ALL" ? true : c.sectionLabel === sectionFilter))
      .filter((c) => {
        if (!query) return true;
        const hay = `${adminClassDisplayTitle(c)} ${c.homeroom} ${c.classTeacherName}`.toLowerCase();
        return hay.includes(query);
      })
      .sort((a, b) => {
        const g = a.classLabel.localeCompare(b.classLabel);
        if (g !== 0) return g;
        return a.sectionLabel.localeCompare(b.sectionLabel);
      });
  }, [q, classFilter, sectionFilter]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Total classes
          </p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{overview.total}</p>
          <p className="mt-1 text-xs text-slate-600">Sections in the catalog (demo)</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            With enrolment
          </p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
            {overview.withStudents}
          </p>
          <p className="mt-1 text-xs text-slate-600">Classes that have ≥1 student in admin records</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Students mapped
          </p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
            {overview.totalSeated}
          </p>
          <p className="mt-1 text-xs text-slate-600">Headcount summed by class + section</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Class teachers
          </p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
            {overview.distinctTeachers}
          </p>
          <p className="mt-1 text-xs text-slate-600">Unique names in this demo roster</p>
        </div>
      </div>

      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          By grade
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["Class 5", "Class 6", "Class 8"] as const).map((g) => (
            <span
              key={g}
              className="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white/70 px-3 py-1 text-xs font-semibold text-slate-800"
            >
              {g}
              <span className="font-mono text-[10px] font-normal text-slate-500">
                {overview.byGrade[g] ?? 0} sections
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search class, homeroom, class teacher…"
              className="w-full rounded-xl border border-slate-900/10 bg-white/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Class
            </span>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value as AdminClassGradeFilter)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              {CLASS_FILTER_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c === "ALL" ? "All classes" : c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Section
            </span>
            <select
              value={sectionFilter}
              onChange={(e) =>
                setSectionFilter(e.target.value as AdminClassSectionFilter)
              }
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              {SECTION_FILTER_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All sections" : s}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {!ready ? (
        <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
          Loading classes…
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-900/10 bg-white/60">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-900/10 bg-slate-50/90 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-3 py-2">Class</th>
                <th className="px-3 py-2">Homeroom</th>
                <th className="px-3 py-2">Class teacher</th>
                <th className="px-3 py-2 text-right">Students</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10 bg-white/70">
              {filtered.length === 0 ? (
                <tr>
                  <td className="px-3 py-6 text-center text-sm text-slate-600" colSpan={4}>
                    No classes match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const n = enrollByClassSection.get(countKey(c)) ?? 0;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-slate-900">{adminClassDisplayTitle(c)}</p>
                        <p className="font-mono text-[10px] text-slate-400">{c.id}</p>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-700">{c.homeroom}</td>
                      <td className="px-3 py-2.5 text-sm text-slate-900">{c.classTeacherName}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs text-slate-600">
                        {n}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
