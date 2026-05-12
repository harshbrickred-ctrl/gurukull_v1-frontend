"use client";

import Link from "next/link";
import { Search, Pencil, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  deleteAdminStaff,
  readAdminStaff,
  type AdminStaff,
  type AdminStaffStatus,
} from "@/lib/demoData/adminStaffStore";

type StatusFilter = "ALL" | AdminStaffStatus;

function statusPill(s: AdminStaffStatus) {
  const map: Record<AdminStaffStatus, string> = {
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

export function AdminStaffWorkspace() {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-admin-staff-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-admin-staff-update", bump);
  }, []);

  const staff = useMemo(() => (ready ? readAdminStaff() : []), [ready, tick]);

  const counts = useMemo(() => {
    const total = staff.length;
    const active = staff.filter((s) => s.status === "ACTIVE").length;
    const inactive = total - active;
    const roles = new Set(staff.map((s) => s.role)).size;
    const depts = new Set(staff.map((s) => s.department)).size;
    return { total, active, inactive, roles, depts };
  }, [staff]);

  const roleOptions = useMemo(() => ["ALL", ...Array.from(new Set(staff.map((s) => s.role))).sort()], [staff]);
  const deptOptions = useMemo(() => ["ALL", ...Array.from(new Set(staff.map((s) => s.department))).sort()], [staff]);

  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [deptFilter, setDeptFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return staff
      .filter((s) => (roleFilter === "ALL" ? true : s.role === roleFilter))
      .filter((s) => (deptFilter === "ALL" ? true : s.department === deptFilter))
      .filter((s) => (statusFilter === "ALL" ? true : s.status === statusFilter))
      .filter((s) => {
        if (!query) return true;
        const hay = `${s.fullName} ${s.employeeId} ${s.role} ${s.department} ${s.phone} ${s.email}`.toLowerCase();
        return hay.includes(query);
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [staff, q, roleFilter, deptFilter, statusFilter]);

  function remove(staffId: string) {
    const ok = confirm("Delete this staff record? This cannot be undone (demo).");
    if (!ok) return;
    deleteAdminStaff(staffId);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Total</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.total}</p>
          <p className="mt-1 text-xs text-slate-600">Staff in this demo store</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Active</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.active}</p>
          <p className="mt-1 text-xs text-slate-600">Currently employed</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Roles</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.roles}</p>
          <p className="mt-1 text-xs text-slate-600">Distinct roles</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Departments</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.depts}</p>
          <p className="mt-1 text-xs text-slate-600">Distinct departments</p>
        </div>
      </div>

      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, employee ID, role, phone…"
              className="w-full rounded-xl border border-slate-900/10 bg-white/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Role</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              {roleOptions.map((r) => (
                <option key={r} value={r}>
                  {r === "ALL" ? "All roles" : r}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Department</span>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              {deptOptions.map((d) => (
                <option key={d} value={d}>
                  {d === "ALL" ? "All departments" : d}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              <option value="ALL">All</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </label>
        </div>
      </div>

      {!ready ? (
        <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
          Loading staff…
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-900/10 bg-white/60">
          <table className="w-full min-w-[64rem] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-900/10 bg-slate-50/90 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-3 py-2">Employee</th>
                <th className="px-3 py-2">Staff</th>
                <th className="px-3 py-2">Department</th>
                <th className="px-3 py-2">Contact</th>
                <th className="px-3 py-2 text-right">Salary</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10 bg-white/70">
              {filtered.length === 0 ? (
                <tr>
                  <td className="px-3 py-6 text-center text-sm text-slate-600" colSpan={7}>
                    No staff match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-600">{s.employeeId}</td>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-900">{s.fullName}</p>
                      <p className="text-[11px] text-slate-500">{s.role}</p>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">{s.department}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">
                      <p className="font-medium text-slate-900">{s.phone}</p>
                      <p className="text-[11px] text-slate-500">{s.email}</p>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs text-slate-600">
                      ₹{s.monthlySalaryINR.toLocaleString("en-IN")}
                    </td>
                    <td className="px-3 py-2.5">{statusPill(s.status)}</td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex gap-2">
                        <Link
                          href={`/admin/staff/${s.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-900/10 bg-white/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(s.id)}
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

