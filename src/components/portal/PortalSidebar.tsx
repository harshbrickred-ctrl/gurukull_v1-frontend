"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  BookOpenCheck,
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  HandCoins,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  PlaneTakeoff,
  Presentation,
  School,
  Settings,
  UserCheck,
  UserRound,
  Users,
  UsersRound,
} from "lucide-react";
import type { ReactNode } from "react";

export type PortalNavItem = {
  href: string;
  label: string;
  icon:
    | "home"
    | "dashboard"
    | "students"
    | "teachers"
    | "classes"
    | "attendance"
    | "fees"
    | "events"
    | "leave"
    | "meetings"
    | "announcements"
    | "messages"
    | "staff"
    | "settings"
    | "profile"
    | "children"
    | "academic"
    | "homework"
    | "assessments"
    | "myLeave"
    | "leaveApprovals";
};

export type PortalNavGroup = {
  label: string;
  items: PortalNavItem[];
};

type PortalSidebarProps = {
  groups: PortalNavGroup[];
  title: string;
  subtitle?: string;
  onNavigate?: () => void;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  brandLogoDataUrl?: string | null;
  brandAlt?: string;
  headerSlot?: ReactNode;
};

export function PortalSidebar({
  groups,
  title,
  subtitle,
  onNavigate,
  collapsed = false,
  onToggleCollapsed,
  brandLogoDataUrl,
  brandAlt = "Organization",
  headerSlot,
}: PortalSidebarProps) {
  const pathname = usePathname();

  const renderIcon = (name: PortalNavItem["icon"]) => {
    const cls = "h-4.5 w-4.5";
    switch (name) {
      case "home":
        return <Home className={cls} />;
      case "dashboard":
        return <LayoutDashboard className={cls} />;
      case "students":
        return <School className={cls} />;
      case "teachers":
        return <UsersRound className={cls} />;
      case "classes":
        return <School className={cls} />;
      case "attendance":
        return <ClipboardCheck className={cls} />;
      case "fees":
        return <HandCoins className={cls} />;
      case "events":
        return <Calendar className={cls} />;
      case "leave":
        return <PlaneTakeoff className={cls} />;
      case "meetings":
        return <Users className={cls} />;
      case "announcements":
        return <Bell className={cls} />;
      case "messages":
        return <Mail className={cls} />;
      case "staff":
        return <Users className={cls} />;
      case "settings":
        return <Settings className={cls} />;
      case "profile":
        return <UserRound className={cls} />;
      case "children":
        return <Users className={cls} />;
      case "academic":
        return <BookOpen className={cls} />;
      case "homework":
        return <BookOpenCheck className={cls} />;
      case "assessments":
        return <Presentation className={cls} />;
      case "myLeave":
        return <CalendarDays className={cls} />;
      case "leaveApprovals":
        return <UserCheck className={cls} />;
      default:
        return <CalendarDays className={cls} />;
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-900/10 px-3 py-4">
        <div
          className={`flex ${
            collapsed ? "items-center justify-center gap-2" : "items-start justify-between gap-3"
          }`}
        >
          <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}>
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 ring-1 ring-white/40">
              <img
                src={brandLogoDataUrl ?? "/gurukull-mark.svg"}
                alt={brandAlt}
                className="h-7 w-7"
              />
            </div>
            {!collapsed ? (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{title}</p>
                {subtitle ? (
                  <p className="truncate text-xs text-slate-500">{subtitle}</p>
                ) : null}
              </div>
            ) : null}
          </div>

          {onToggleCollapsed ? (
            <button
              type="button"
              onClick={onToggleCollapsed}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-900/10 bg-white/60 text-slate-700 transition-colors hover:bg-white/90 ${
                collapsed ? "mt-0.5" : "mt-0.5"
              }`}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="h-4.5 w-4.5" />
              ) : (
                <ChevronLeft className="h-4.5 w-4.5" />
              )}
            </button>
          ) : null}
        </div>

        {!collapsed && headerSlot ? <div className="mt-3">{headerSlot}</div> : null}
      </div>

      <nav className={`flex-1 overflow-y-auto ${collapsed ? "px-2 py-4" : "px-3 py-4"}`}>
        {groups.map((group) => (
          <div key={group.label} className="mb-5">
            {!collapsed ? (
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                {group.label}
              </p>
            ) : null}
            <div className="space-y-1">
              {group.items.map((item) => {
                const isHome =
                  item.href === "/parent" ||
                  item.href === "/student" ||
                  item.href === "/teacher" ||
                  item.href === "/admin" ||
                  item.href === "/super-admin";
                const active = isHome
                  ? pathname === item.href || pathname === `${item.href}/`
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    className={`flex items-center rounded-xl text-sm transition-colors ${
                      active
                        ? "border border-cyan-500/25 bg-cyan-500/10 font-medium text-cyan-900"
                        : "text-slate-600 hover:bg-slate-900/[0.04] hover:text-slate-900"
                    } ${collapsed ? "justify-center px-2.5 py-2.5" : "gap-3 px-3 py-2.5"}`}
                  >
                    <span
                      className={`shrink-0 ${
                        collapsed
                          ? "text-slate-700"
                          : active
                            ? "text-cyan-900"
                            : "text-slate-500"
                      }`}
                    >
                      {renderIcon(item.icon)}
                    </span>
                    {!collapsed ? <span className="truncate">{item.label}</span> : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-900/10 p-3">
        <Link
          href="/"
          onClick={onNavigate}
          title={collapsed ? "Sign out (demo)" : undefined}
          aria-label={collapsed ? "Sign out (demo)" : undefined}
          className={`flex w-full items-center rounded-xl border border-slate-900/10 bg-white/60 px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-white/80 ${
            collapsed ? "justify-center" : "justify-center gap-2"
          }`}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed ? "Sign out (demo)" : null}
        </Link>
      </div>
    </div>
  );
}
