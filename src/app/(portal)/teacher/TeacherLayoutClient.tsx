"use client";

import { usePathname } from "next/navigation";

import { PortalShell } from "@/components/portal/PortalShell";
import { getTeacherPageTitle, teacherNavGroups } from "./nav";

export default function TeacherLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const pageTitle = getTeacherPageTitle(pathname);

  return (
    <PortalShell
      pageTitle={pageTitle}
      sidebarTitle="Teacher portal"
      navGroups={teacherNavGroups}
    >
      {children}
    </PortalShell>
  );
}

