"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { pageGuardSuperAdminPermission } from "@/lib/demoData/superAdminAccessControl";
import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";
import { SuperAdminAccessGuard } from "./SuperAdminAccessGuard";

/**
 * Applies current simulated SaaS-operator role permissions to any super-admin route.
 */
export function SuperAdminRouteGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { permissions } = useSuperAdminAccessControl();
  const req = pageGuardSuperAdminPermission(pathname);

  if (!req) return <>{children}</>;
  if (permissions.has(req)) return <>{children}</>;

  return (
    <SuperAdminAccessGuard require={req} title="This SaaS console area is restricted" />
  );
}
