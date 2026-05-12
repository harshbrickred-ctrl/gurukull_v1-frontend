"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";

import type { AdminPermission } from "@/lib/demoData/adminRolesStore";
import { useAdminAccessControl } from "@/lib/demoData/useAdminAccessControl";

export function AdminAccessGuard({
  require,
  title = "Access restricted",
  children,
}: {
  require: AdminPermission;
  title?: string;
  children: React.ReactNode;
}) {
  const { currentRole, permissions } = useAdminAccessControl();
  if (permissions.has(require)) return <>{children}</>;

  return (
    <div className="rounded-2xl border border-rose-500/25 bg-rose-50 p-5">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-500/20 bg-white text-rose-800">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-rose-950">{title}</p>
          <p className="mt-1 text-sm text-rose-900/90">
            Your current role{" "}
            <span className="font-semibold">{currentRole?.name ?? "Unknown role"}</span> does not
            have permission <span className="font-mono text-xs">{require}</span>.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/admin/roles"
              className="rounded-xl border border-rose-500/25 bg-white px-3 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-100"
            >
              Review roles
            </Link>
            <Link
              href="/admin"
              className="rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Go to dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

