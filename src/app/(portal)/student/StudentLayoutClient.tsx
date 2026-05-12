"use client";

import { PortalShell } from "@/components/portal/PortalShell";
import { usePathname } from "next/navigation";
import { getStudentPageTitle, studentNavGroups } from "./nav";

export default function StudentLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const pageTitle = getStudentPageTitle(pathname);

  return (
    <PortalShell
      pageTitle={pageTitle}
      sidebarTitle="Student portal"
      navGroups={studentNavGroups}
    >
      {children}
    </PortalShell>
  );
}
