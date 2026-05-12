"use client";

import Link from "next/link";
import { Search, Pencil, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  deleteAdminTeacher,
  readAdminTeachers,
  type AdminTeacher,
  type AdminTeacherStatus,
} from "@/lib/demoData/adminTeachersStore";

const SUBJECT_OPTIONS = ["ALL", "English", "Mathematics", "Science", "Social Science", "Hindi", "Computer Science"] as const;
const STATUS_OPTIONS = ["ALL", "ACTIVE", "INACTIVE"] as const;

function statusPill(s: AdminTeacherStatus) {
  const map: Record<AdminTeacherStatus, string> = {
    ACTIVE: "bg-emerald-500/12 text-emerald-950 ring-emerald-500/25",
    INACTIVE: "bg-slate-500/12 text-slate-900 ring-slate-500/25",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${map[s]}`}
    >
      {s}
    </span>
  );
}

export function AdminTeachersWorkspace() {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-teachers-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-admin-teachers-update", bump);
  }, []);

  const teachers = useMemo(() => (ready ? readAdminTeachers() : []), [ready, tick]);

  const counts = useMemo(() => {
    const total = teachers.length;
    const active = teachers.filter((t) => t.status === "ACTIVE").length;
    const inactive = total - active;
    const subjects = new Set(teachers.map((t) => t.subject)).size;
    return { total, active, inactive, subjects };
  }, [teachers]);

  const [q, setQ] = useState("");
  const [subjectFilter, setSubjectFilter] = useState<(typeof SUBJECT_OPTIONS)[number]>("ALL");
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_OPTIONS)[number]>("ALL");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return teachers
      .filter((t) => (subjectFilter === "ALL" ? true : t.subject === subjectFilter))
      .filter((t) => (statusFilter === "ALL" ? true : t.status === statusFilter))
      .filter((t) => {
        if (!query) return true;
        const hay = `${t.fullName} ${t.shortName} ${t.employeeId} ${t.email} ${t.phone} ${t.subject} ${t.designation}`.toLowerCase();
        return hay.includes(query);
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [teachers, q, subjectFilter, statusFilter]);

  function remove(teacherId: string) {
    const ok = confirm("Delete this teacher record? This cannot be undone (demo).");
    if (!ok) return;
    deleteAdminTeacher(teacherId);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Total</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.total}</p>
          <p className="mt-1 text-xs text-slate-600">Teachers in this demo store</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Active</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.active}</p>
          <p className="mt-1 text-xs text-slate-600">Currently employed</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Inactive</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.inactive}</p>
          <p className="mt-1 text-xs text-slate-600">On leave / exited</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Subjects</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.subjects}</p>
          <p className="mt-1 text-xs text-slate-600">Distinct subjects</p>
        </div>
      </div>

      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, employee ID, subject, phone…"
              className="w-full rounded-xl border border-slate-900/10 bg-white/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Subject</span>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value as any)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              {SUBJECT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All subjects" : s}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All" : s}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {!ready ? (
        <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
          Loading teachers…
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-900/10 bg-white/60">
          <table className="w-full min-w-[62rem] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-900/10 bg-slate-50/90 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-3 py-2">Employee</th>
                <th className="px-3 py-2">Teacher</th>
                <th className="px-3 py-2">Subject</th>
                <th className="px-3 py-2">Contact</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10 bg-white/70">
              {filtered.length === 0 ? (
                <tr>
                  <td className="px-3 py-6 text-center text-sm text-slate-600" colSpan={6}>
                    No teachers match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-600">{t.employeeId}</td>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-900">{t.fullName}</p>
                      <p className="text-[11px] text-slate-500">{t.designation} · {t.shortName}</p>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">{t.subject}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">
                      <p className="font-medium text-slate-900">{t.phone}</p>
                      <p className="text-[11px] text-slate-500">{t.email}</p>
                    </td>
                    <td className="px-3 py-2.5">{statusPill(t.status)}</td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex gap-2">
                        <Link
                          href={`/admin/teachers/${t.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-900/10 bg-white/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(t.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/20 bg-rose-500/8 px-2.5 py-1.5 text-[11px] font-semibold text-rose-900 hover:bg-rose-500/12"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

