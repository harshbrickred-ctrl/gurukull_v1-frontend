"use client";

import { useEffect, useMemo, useState } from "react";
import {
  KeyRound,
  Lock,
  LogOut,
  Search,
  ShieldCheck,
  ShieldOff,
  Unlock,
  Users,
} from "lucide-react";

import { StatCard } from "@/components/portal/StatCard";
import {
  SUPER_ADMIN_SCHOOLS_EVENT,
  readSuperAdminSchools,
  type SuperAdminSchoolTenant,
} from "@/lib/demoData/superAdminSchoolsStore";
import {
  SUPER_ADMIN_USERS_EVENT,
  forceLogoutUser,
  issuePasswordReset,
  readSuperAdminUsers,
  setUserStatus,
  usersSummary,
  type GlobalUserRole,
  type GlobalUserStatus,
  type SuperAdminUser,
} from "@/lib/demoData/superAdminUsersStore";

type StatusFilter = "ALL" | GlobalUserStatus;
type RoleFilter = "ALL" | GlobalUserRole;
type SchoolFilter = "ALL" | string;

function Pill({ tone, children }: { tone: "ok" | "warn" | "bad" | "muted"; children: string }) {
  const cls =
    tone === "ok"
      ? "bg-emerald-500/12 text-emerald-800"
      : tone === "warn"
        ? "bg-amber-500/12 text-amber-900"
        : tone === "bad"
          ? "bg-rose-500/12 text-rose-900"
          : "bg-slate-500/10 text-slate-700";
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${cls}`}>{children}</span>;
}

function roleTone(role: GlobalUserRole): "ok" | "warn" | "bad" | "muted" {
  if (role === "SUPER_ADMIN") return "bad";
  if (role === "SCHOOL_ADMIN") return "warn";
  return "muted";
}

function statusTone(s: GlobalUserStatus): "ok" | "warn" | "bad" {
  if (s === "ACTIVE") return "ok";
  if (s === "LOCKED") return "bad";
  return "warn";
}

function schoolLabel(schools: SuperAdminSchoolTenant[], schoolId: string | null): string {
  if (!schoolId) return "SaaS (Gurukull)";
  return schools.find((s) => s.id === schoolId)?.schoolName ?? "Unknown school";
}

export function SuperAdminUsersWorkspace() {
  const [bump, setBump] = useState(0);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [role, setRole] = useState<RoleFilter>("ALL");
  const [school, setSchool] = useState<SchoolFilter>("ALL");

  useEffect(() => {
    const fn = () => setBump((x) => x + 1);
    window.addEventListener(SUPER_ADMIN_USERS_EVENT, fn);
    window.addEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
    return () => {
      window.removeEventListener(SUPER_ADMIN_USERS_EVENT, fn);
      window.removeEventListener(SUPER_ADMIN_SCHOOLS_EVENT, fn);
    };
  }, []);

  const schools = useMemo(() => readSuperAdminSchools(), [bump]);
  const all = useMemo(() => readSuperAdminUsers(), [bump]);
  const summary = useMemo(() => usersSummary(), [bump]);

  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return all.filter((u) => {
      if (status !== "ALL" && u.status !== status) return false;
      if (role !== "ALL" && u.role !== role) return false;
      if (school !== "ALL") {
        if (school === "__SAAS__") return u.schoolId === null;
        if (u.schoolId !== school) return false;
      }
      if (!qq) return true;
      return (
        u.fullName.toLowerCase().includes(qq) ||
        u.email.toLowerCase().includes(qq) ||
        u.phone.toLowerCase().includes(qq) ||
        schoolLabel(schools, u.schoolId).toLowerCase().includes(qq)
      );
    });
  }, [all, q, role, school, schools, status]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Users" value={String(summary.total)} hint="All accounts" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Active" value={String(summary.active)} hint="Can login" icon={<ShieldCheck className="h-5 w-5" />} />
        <StatCard label="Locked" value={String(summary.locked)} hint="Access blocked" icon={<ShieldOff className="h-5 w-5" />} />
        <StatCard label="Reset required" value={String(summary.resetRequired)} hint="Must change password" icon={<KeyRound className="h-5 w-5" />} />
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, email, phone, school…"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={school}
              onChange={(e) => setSchool(e.target.value as SchoolFilter)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All schools</option>
              <option value="__SAAS__">SaaS (Gurukull)</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.schoolName}
                </option>
              ))}
            </select>

            <select
              value={role}
              onChange={(e) => setRole(e.target.value as RoleFilter)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All roles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="SCHOOL_ADMIN">School Admin</option>
              <option value="TEACHER">Teacher</option>
              <option value="PARENT">Parent</option>
              <option value="STUDENT">Student</option>
              <option value="ACCOUNTANT">Accountant</option>
              <option value="RECEPTIONIST">Receptionist</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="LOCKED">Locked</option>
              <option value="DISABLED">Disabled</option>
            </select>
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">School</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Last login</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => {
                const schoolName = schoolLabel(schools, u.schoolId);
                const canAct = u.role !== "SUPER_ADMIN"; // demo safeguard
                return (
                  <tr key={u.id} className="border-t border-slate-900/5">
                    <td className="px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">{u.fullName}</p>
                        <p className="truncate text-xs text-slate-600">
                          {u.email} · {u.phone}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{schoolName}</td>
                    <td className="px-4 py-3">
                      <Pill tone={roleTone(u.role)}>{u.role.replaceAll("_", " ")}</Pill>
                    </td>
                    <td className="px-4 py-3">
                      <Pill tone={statusTone(u.status)}>{u.status}</Pill>
                      {u.mustResetPassword ? (
                        <span className="ml-2 inline-flex rounded-full bg-violet-500/12 px-2 py-0.5 text-[11px] font-semibold text-violet-900">
                          Reset required
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {u.lastLoginISO ? u.lastLoginISO.slice(0, 10) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-2">
                        {u.status === "ACTIVE" ? (
                          <button
                            type="button"
                            disabled={!canAct}
                            onClick={() => setUserStatus(u.id, "LOCKED")}
                            className="inline-flex items-center gap-2 rounded-lg border border-rose-500/20 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                            title={canAct ? "Lock account" : "Locked for safety in demo"}
                          >
                            <Lock className="h-4 w-4" /> Lock
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAct}
                            onClick={() => setUserStatus(u.id, "ACTIVE")}
                            className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                            title={canAct ? "Unlock account" : "Protected in demo"}
                          >
                            <Unlock className="h-4 w-4" /> Unlock
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={!canAct}
                          onClick={() => {
                            const ok = window.confirm(
                              `Issue a password reset for ${u.fullName}?\n\nThis will force a reset on next sign-in (demo).`,
                            );
                            if (!ok) return;
                            const { tempPassword } = issuePasswordReset(u.id);
                            window.alert(
                              `Password reset issued.\n\nTemporary password (demo): ${tempPassword}\n\nIn production, this would be sent securely and logged.`,
                            );
                          }}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-900/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                          title="Reset password"
                        >
                          <KeyRound className="h-4 w-4" /> Reset
                        </button>

                        <button
                          type="button"
                          disabled={!canAct}
                          onClick={() => {
                            const ok = window.confirm(
                              `Force logout ${u.fullName} from all devices? (demo)`,
                            );
                            if (!ok) return;
                            forceLogoutUser(u.id);
                            window.alert("All sessions revoked (demo).");
                          }}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-900/10 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                          title="Force logout"
                        >
                          <LogOut className="h-4 w-4" /> Logout
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {rows.length === 0 ? (
                <tr className="border-t border-slate-900/5">
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-600">
                    No users match your filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

