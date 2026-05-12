import type { PortalNavGroup } from "@/components/portal/PortalSidebar";

export const superAdminNavGroups: PortalNavGroup[] = [
  {
    label: "Dashboard",
    items: [{ href: "/super-admin", label: "Overview", icon: "dashboard" }],
  },
  {
    label: "Tenants",
    items: [{ href: "/super-admin/schools", label: "Schools", icon: "classes" }],
  },
  {
    label: "Users & access",
    items: [
      { href: "/super-admin/users", label: "Users", icon: "teachers" },
      { href: "/super-admin/roles", label: "Roles", icon: "settings" },
    ],
  },
  {
    label: "Billing",
    items: [
      { href: "/super-admin/billing/plans", label: "Plans", icon: "fees" },
      { href: "/super-admin/billing/payments", label: "Payments", icon: "fees" },
      { href: "/super-admin/billing/invoices", label: "Invoices", icon: "fees" },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        href: "/super-admin/notifications",
        label: "Notifications",
        icon: "announcements",
      },
      { href: "/super-admin/support", label: "Support", icon: "messages" },
    ],
  },
  {
    label: "Security",
    items: [
      { href: "/super-admin/security/logins", label: "Login activity", icon: "attendance" },
      { href: "/super-admin/security/audit", label: "Audit logs", icon: "attendance" },
      { href: "/super-admin/security/sessions", label: "Sessions", icon: "attendance" },
    ],
  },
  {
    label: "Platform",
    items: [{ href: "/super-admin/settings", label: "Platform settings", icon: "settings" }],
  },
];

export function getSuperAdminPageTitle(pathname: string): string {
  if (pathname.startsWith("/super-admin/schools")) return "Schools";
  if (pathname.startsWith("/super-admin/users")) return "Users";
  if (pathname.startsWith("/super-admin/roles")) return "Roles & permissions";
  if (pathname.startsWith("/super-admin/billing/plans")) return "Pricing plans";
  if (pathname.startsWith("/super-admin/billing/payments")) return "Payments";
  if (pathname.startsWith("/super-admin/billing/invoices")) return "Invoices";
  if (pathname.startsWith("/super-admin/notifications")) return "Notifications";
  if (pathname.startsWith("/super-admin/support")) return "Support";
  if (pathname.startsWith("/super-admin/security/logins")) return "Login activity";
  if (pathname.startsWith("/super-admin/security/audit")) return "Audit logs";
  if (pathname.startsWith("/super-admin/security/sessions")) return "Sessions";
  if (pathname.startsWith("/super-admin/settings")) return "Platform settings";
  return "Super Admin Dashboard";
}

