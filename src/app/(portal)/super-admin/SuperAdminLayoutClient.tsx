"use client";

import { usePathname } from "next/navigation";

import { PortalShell } from "@/components/portal/PortalShell";
import { SuperAdminRoleSwitcher } from "@/components/portal/superAdmin/SuperAdminRoleSwitcher";
import { SuperAdminRouteGuard } from "@/components/portal/superAdmin/SuperAdminRouteGuard";
import { requiredSuperAdminPermissionForHref } from "@/lib/demoData/superAdminAccessControl";
import { useSuperAdminAccessControl } from "@/lib/demoData/useSuperAdminAccessControl";
import { getSuperAdminPageTitle, superAdminNavGroups } from "./nav";

export default function SuperAdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const pageTitle = getSuperAdminPageTitle(pathname);
  const { permissions } = useSuperAdminAccessControl();

  const filteredNav = superAdminNavGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((it) => {
        const req = requiredSuperAdminPermissionForHref(it.href);
        if (!req) return true;
        return permissions.has(req);
      }),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <PortalShell
      pageTitle={pageTitle}
      sidebarTitle="Super admin"
      navGroups={filteredNav}
      brandingMode="saas"
      saasName="Gurukull"
      sidebarHeaderSlot={<SuperAdminRoleSwitcher />}
    >
      <SuperAdminRouteGuard>{children}</SuperAdminRouteGuard>
    </PortalShell>
  );
}

