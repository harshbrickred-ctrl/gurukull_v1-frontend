"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";

import type { SuperAdminPermission } from "@/lib/demoData/superAdminRolesStore";
import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";

export function SuperAdminAccessGuard({
  require,
  title = "Access restricted",
  children,
}: {
  require: SuperAdminPermission;
  title?: string;
  children?: React.ReactNode;
}) {
  const { currentRole, permissions } = useSuperAdminAccessControl();
  if (permissions.has(require)) return <>{children ?? null}</>;

  return (
    <div className="rounded-2xl border border-rose-500/25 bg-rose-50 p-5">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-500/20 bg-white text-rose-800">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-rose-950">{title}</p>
          <p className="mt-1 text-sm text-rose-900/90">
            Your simulated operator role{" "}
            <span className="font-semibold">{currentRole?.name ?? "Unknown"}</span> does not include{" "}
            <span className="font-mono text-xs">{require}</span>.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/super-admin/roles"
              className="rounded-xl border border-rose-500/25 bg-white px-3 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-100"
            >
              Platform roles
            </Link>
            <Link
              href="/super-admin"
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
