"use client";

import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { readAdminTeachers, type AdminTeacher } from "@/lib/demoData/adminTeachersStore";
import { adminSchoolClasses, adminClassDisplayTitle } from "@/lib/demoData/adminClassesDemo";
import {
  clearTeacherMarkForDate,
  readAttendanceForDate,
  todayLocalISO,
  upsertTeacherMarkForDate,
  type TeacherAttendanceMark,
} from "@/lib/demoData/adminTeacherAttendanceStore";

type StatusFilter = "ALL" | TeacherAttendanceMark | "UNMARKED";
type SubjectFilter = "ALL" | string;
type DesignationFilter = "ALL" | string;
type ClassFilter = "ALL" | string; // class section id (e.g. cls_8B)

function markPill(mark: TeacherAttendanceMark) {
  const map: Record<TeacherAttendanceMark, string> = {
    PRESENT: "bg-emerald-500/12 text-emerald-950 ring-emerald-500/25",
    LATE: "bg-amber-500/12 text-amber-950 ring-amber-500/25",
    ABSENT: "bg-rose-500/12 text-rose-950 ring-rose-500/25",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${map[mark]}`}
    >
      {mark}
    </span>
  );
}

function countKey(dateISO: string, teacherId: string) {
  return `${dateISO}|${teacherId}`;
}

export function AdminTeacherAttendanceWorkspace() {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-teachers-update", bump);
    window.addEventListener("gurukull-admin-teacher-attendance-update", bump);
    setReady(true);
    return () => {
      window.removeEventListener("gurukull-admin-teachers-update", bump);
      window.removeEventListener("gurukull-admin-teacher-attendance-update", bump);
    };
  }, []);

  const [dateISO, setDateISO] = useState(todayLocalISO());
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>("ALL");
  const [designationFilter, setDesignationFilter] = useState<DesignationFilter>("ALL");
  const [classFilter, setClassFilter] = useState<ClassFilter>("ALL");

  const teachers = useMemo(() => (ready ? readAdminTeachers() : []), [ready, tick]);
  const rowsForDate = useMemo(() => (ready ? readAttendanceForDate(dateISO) : []), [ready, tick, dateISO]);

  const classTeacherMap = useMemo(() => {
    // teacherId -> list of class section ids where they are class teacher (based on name match)
    const byName = new Map<string, string[]>();
    for (const c of adminSchoolClasses) {
      const arr = byName.get(c.classTeacherName) ?? [];
      arr.push(c.id);
      byName.set(c.classTeacherName, arr);
    }
    const byId = new Map<string, string[]>();
    for (const t of teachers) {
      byId.set(t.id, byName.get(t.fullName) ?? []);
    }
    return byId;
  }, [teachers]);

  const filterOptions = useMemo(() => {
    const subjects = Array.from(new Set(teachers.map((t) => t.subject))).sort((a, b) => a.localeCompare(b));
    const designations = Array.from(new Set(teachers.map((t) => t.designation))).sort((a, b) => a.localeCompare(b));
    const classIds = Array.from(new Set(adminSchoolClasses.map((c) => c.id))).sort((a, b) => a.localeCompare(b));
    return { subjects, designations, classIds };
  }, [teachers]);

  const marksByTeacherId = useMemo(() => {
    const m = new Map<string, TeacherAttendanceMark>();
    for (const r of rowsForDate) m.set(r.teacherId, r.mark);
    return m;
  }, [rowsForDate]);

  const filteredTeachers = useMemo(() => {
    const query = q.trim().toLowerCase();
    return teachers
      .filter((t) => t.status === "ACTIVE") // attendance list for active teachers
      .filter((t) => (subjectFilter === "ALL" ? true : t.subject === subjectFilter))
      .filter((t) => (designationFilter === "ALL" ? true : t.designation === designationFilter))
      .filter((t) => {
        if (classFilter === "ALL") return true;
        const cls = classTeacherMap.get(t.id) ?? [];
        return cls.includes(classFilter);
      })
      .filter((t) => {
        if (!query) return true;
        const hay = `${t.fullName} ${t.employeeId} ${t.shortName} ${t.subject} ${t.designation}`.toLowerCase();
        return hay.includes(query);
      })
      .filter((t) => {
        if (statusFilter === "ALL") return true;
        const m = marksByTeacherId.get(t.id);
        if (statusFilter === "UNMARKED") return !m;
        return m === statusFilter;
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [teachers, q, statusFilter, subjectFilter, designationFilter, classFilter, classTeacherMap, marksByTeacherId]);

  const counts = useMemo(() => {
    const activeTeachers = teachers.filter((t) => t.status === "ACTIVE").length;
    const present = Array.from(marksByTeacherId.values()).filter((m) => m === "PRESENT").length;
    const late = Array.from(marksByTeacherId.values()).filter((m) => m === "LATE").length;
    const absent = Array.from(marksByTeacherId.values()).filter((m) => m === "ABSENT").length;
    const marked = present + late + absent;
    const unmarked = Math.max(0, activeTeachers - marked);
    return { activeTeachers, present, late, absent, marked, unmarked };
  }, [teachers, marksByTeacherId]);

  function setMark(t: AdminTeacher, mark: TeacherAttendanceMark | "CLEAR") {
    if (mark === "CLEAR") {
      clearTeacherMarkForDate(dateISO, t.id);
      return;
    }
    upsertTeacherMarkForDate({ dateISO, teacherId: t.id, mark, source: "MANUAL" });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Teacher attendance (demo)
          </p>
          <p className="mt-1 text-sm text-slate-600">
            This simulates attendance captured via POS / machine / manual. For now, marks are manual.
          </p>
        </div>
        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Date
          </span>
          <input
            type="date"
            value={dateISO}
            onChange={(e) => setDateISO(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 lg:col-span-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Active teachers</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.activeTeachers}</p>
          <p className="mt-1 text-xs text-slate-600">Eligible for attendance</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Present</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.present}</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Late</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.late}</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Absent</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.absent}</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Unmarked</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.unmarked}</p>
        </div>
      </div>

      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search teacher, employee ID, subject…"
              className="w-full rounded-xl border border-slate-900/10 bg-white/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </div>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Filter
            </span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              <option value="ALL">All</option>
              <option value="UNMARKED">Unmarked</option>
              <option value="PRESENT">Present</option>
              <option value="LATE">Late</option>
              <option value="ABSENT">Absent</option>
            </select>
          </label>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Subject
            </span>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value as SubjectFilter)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              <option value="ALL">All</option>
              {filterOptions.subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Designation
            </span>
            <select
              value={designationFilter}
              onChange={(e) => setDesignationFilter(e.target.value as DesignationFilter)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              <option value="ALL">All</option>
              {filterOptions.designations.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Class (class teacher)
            </span>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value as ClassFilter)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              <option value="ALL">All</option>
              {filterOptions.classIds.map((id) => {
                const c = adminSchoolClasses.find((x) => x.id === id);
                return (
                  <option key={id} value={id}>
                    {c ? adminClassDisplayTitle(c) : id}
                  </option>
                );
              })}
            </select>
          </label>
        </div>
      </div>

      {!ready ? (
        <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
          Loading…
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-900/10 bg-white/60">
          <table className="w-full min-w-[62rem] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-900/10 bg-slate-50/90 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-3 py-2">Employee</th>
                <th className="px-3 py-2">Teacher</th>
                <th className="px-3 py-2">Subject</th>
                <th className="px-3 py-2">Mark</th>
                <th className="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10 bg-white/70">
              {filteredTeachers.length === 0 ? (
                <tr>
                  <td className="px-3 py-6 text-center text-sm text-slate-600" colSpan={5}>
                    No teachers match your filters.
                  </td>
                </tr>
              ) : (
                filteredTeachers.map((t) => {
                  const mark = marksByTeacherId.get(t.id);
                  return (
                    <tr key={countKey(dateISO, t.id)} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2.5 font-mono text-xs text-slate-600">{t.employeeId}</td>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-slate-900">{t.fullName}</p>
                        <p className="text-[11px] text-slate-500">{t.designation} · {t.shortName}</p>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-slate-700">{t.subject}</td>
                      <td className="px-3 py-2.5">
                        {mark ? (
                          markPill(mark)
                        ) : (
                          <span className="text-xs font-semibold text-slate-400">UNMARKED</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setMark(t, "PRESENT")}
                            className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-950 hover:bg-emerald-500/15"
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            onClick={() => setMark(t, "LATE")}
                            className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-amber-950 hover:bg-amber-500/15"
                          >
                            Late
                          </button>
                          <button
                            type="button"
                            onClick={() => setMark(t, "ABSENT")}
                            className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-950 hover:bg-rose-500/15"
                          >
                            Absent
                          </button>
                          {mark ? (
                            <button
                              type="button"
                              onClick={() => setMark(t, "CLEAR")}
                              className="rounded-lg border border-slate-900/10 bg-white/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-white"
                            >
                              Clear
                            </button>
                          ) : null}
                        </div>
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

