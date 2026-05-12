"use client";

import { usePathname } from "next/navigation";

import { PortalShell } from "@/components/portal/PortalShell";
import { adminNavGroups, getAdminPageTitle } from "./nav";
import { AdminRoleSwitcher } from "@/components/portal/admin/AdminRoleSwitcher";
import { useAdminAccessControl } from "@/lib/demoData/useAdminAccessControl";
import { requiredPermissionForAdminHref } from "@/lib/demoData/adminAccessControl";

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const pageTitle = getAdminPageTitle(pathname);
  const { permissions } = useAdminAccessControl();

  const filteredNav = adminNavGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((it) => {
        const req = requiredPermissionForAdminHref(it.href);
        if (!req) return true;
        return permissions.has(req);
      }),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <PortalShell
      pageTitle={pageTitle}
      sidebarTitle="Admin portal"
      navGroups={filteredNav}
      sidebarHeaderSlot={<AdminRoleSwitcher />}
    >
      {children}
    </PortalShell>
  );
}

