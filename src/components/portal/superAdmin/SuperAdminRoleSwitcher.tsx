"use client";

import Link from "next/link";
import { Shield } from "lucide-react";

import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";

export function SuperAdminRoleSwitcher() {
  const { roles, currentRole, setCurrentRoleId } = useSuperAdminAccessControl();

  return (
    <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
        SaaS access (demo)
      </p>
      <div className="mt-2 flex items-center gap-2">
        <Shield className="h-4 w-4 text-slate-500" />
        <select
          value={currentRole?.id ?? ""}
          onChange={(e) => setCurrentRoleId(e.target.value)}
          className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="text-slate-600">
          {currentRole ? `${currentRole.permissions.length} platform perms` : "No role"}
        </span>
        <Link href="/super-admin/roles" className="font-semibold text-cyan-700 hover:text-cyan-800">
          Manage roles
        </Link>
      </div>
    </div>
  );
}
