"use client";

import { PortalShell } from "@/components/portal/PortalShell";
import { usePathname } from "next/navigation";
import { getParentPageTitle, parentNavGroups } from "./nav";

export default function ParentLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const pageTitle = getParentPageTitle(pathname);

  return (
    <PortalShell
      pageTitle={pageTitle}
      sidebarTitle="Parent portal"
      navGroups={parentNavGroups}
    >
      {children}
    </PortalShell>
  );
}
