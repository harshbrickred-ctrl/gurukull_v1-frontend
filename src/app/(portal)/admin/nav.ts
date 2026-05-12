import type { PortalNavGroup } from "@/components/portal/PortalSidebar";

export const adminNavGroups: PortalNavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: "dashboard" }],
  },
  {
    label: "Academics",
    items: [
      { href: "/admin/students", label: "Students", icon: "students" },
      { href: "/admin/teachers", label: "Teachers", icon: "teachers" },
      { href: "/admin/classes", label: "Classes", icon: "classes" },
      { href: "/admin/attendance", label: "Attendance", icon: "attendance" },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/admin/fees", label: "Fees", icon: "fees" },
      { href: "/admin/events", label: "Events", icon: "events" },
      { href: "/admin/leave", label: "Leave", icon: "leave" },
      { href: "/admin/meetings", label: "Meetings", icon: "meetings" },
    ],
  },
  {
    label: "Communication",
    items: [
      { href: "/admin/announcements", label: "Announcements", icon: "announcements" },
      { href: "/admin/messages", label: "Messages", icon: "messages" },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/staff", label: "Staff", icon: "staff" },
      { href: "/admin/roles", label: "Roles", icon: "settings" },
      { href: "/admin/settings", label: "Settings", icon: "settings" },
    ],
  },
];

export function getAdminPageTitle(pathname: string): string {
  if (pathname.startsWith("/admin/settings")) return "Settings";
  if (pathname.startsWith("/admin/roles")) return "Roles";
  if (pathname.startsWith("/admin/staff")) return "Staff";
  if (pathname.startsWith("/admin/teachers")) return "Teachers";
  if (pathname.startsWith("/admin/messages")) return "Messages";
  if (pathname.startsWith("/admin/announcements")) return "Announcements";
  if (pathname.startsWith("/admin/meetings")) return "Meetings";
  if (pathname.startsWith("/admin/leave")) return "Leave";
  if (pathname.startsWith("/admin/events")) return "Events";
  if (pathname.startsWith("/admin/fees")) return "Fees";
  if (pathname.startsWith("/admin/attendance")) return "Attendance";
  if (pathname.startsWith("/admin/classes")) return "Classes";
  if (pathname.startsWith("/admin/students")) return "Students";
  return "Dashboard";
}

