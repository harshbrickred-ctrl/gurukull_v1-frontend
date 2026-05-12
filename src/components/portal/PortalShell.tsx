"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { PortalNavGroup } from "./PortalSidebar";
import { PortalSidebar } from "./PortalSidebar";
import { PortalTopbar } from "./PortalTopbar";
import {
  ADMIN_SETTINGS_EVENT,
  readAdminSettings,
} from "@/lib/demoData/adminSettingsStore";

type PortalShellProps = {
  children: ReactNode;
  pageTitle: string;
  sidebarTitle: string;
  sidebarSubtitle?: string;
  navGroups: PortalNavGroup[];
  brandingMode?: "org" | "saas";
  saasName?: string;
  saasLogoSrc?: string;
  sidebarHeaderSlot?: ReactNode;
};

const SIDEBAR_COLLAPSE_KEY = "gurukull_portal_sidebar_collapsed_v1";

export function PortalShell({
  children,
  pageTitle,
  sidebarTitle,
  sidebarSubtitle,
  navGroups,
  brandingMode = "org",
  saasName = "Gurukull",
  saasLogoSrc = "/gurukull-mark.svg",
  sidebarHeaderSlot,
}: PortalShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [orgName, setOrgName] = useState<string | null>(null);
  const [orgLogoDataUrl, setOrgLogoDataUrl] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SIDEBAR_COLLAPSE_KEY);
      setCollapsed(raw === "1");
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSE_KEY, collapsed ? "1" : "0");
    } catch {
      // ignore
    }
  }, [collapsed]);

  useEffect(() => {
    if (brandingMode === "saas") {
      setOrgName(saasName);
      setOrgLogoDataUrl(null);
      return;
    }
    const sync = () => {
      const s = readAdminSettings();
      setOrgName(s.school.legalName || s.school.shortName || null);
      setOrgLogoDataUrl(s.branding.logoDataUrl ?? null);
    };
    sync();
    window.addEventListener(ADMIN_SETTINGS_EVENT, sync);
    return () => window.removeEventListener(ADMIN_SETTINGS_EVENT, sync);
  }, [brandingMode, saasName]);

  // Sidebar header should represent the tenant (school) or SaaS brand,
  // and show the portal type as the subtitle.
  const effectiveSidebarTitle =
    brandingMode === "saas" ? saasName : orgName ?? sidebarTitle;
  const effectiveSidebarSubtitle = sidebarTitle;
  const effectiveLogo =
    brandingMode === "saas" ? saasLogoSrc : orgLogoDataUrl;

  return (
    <div className="app-background min-h-[100svh]">
      <div className="mx-auto flex min-h-[100svh] w-full max-w-[1600px]">
        {/* Desktop sidebar */}
        <aside
          className={`hidden shrink-0 border-r border-slate-900/10 bg-white/50 backdrop-blur-xl md:block ${
            collapsed ? "w-20" : "w-64"
          }`}
        >
          <PortalSidebar
            groups={navGroups}
            title={effectiveSidebarTitle}
            subtitle={effectiveSidebarSubtitle}
            brandLogoDataUrl={effectiveLogo}
            brandAlt={orgName ?? effectiveSidebarTitle ?? "Organization"}
            headerSlot={sidebarHeaderSlot}
            collapsed={collapsed}
            onToggleCollapsed={() => setCollapsed((v) => !v)}
          />
        </aside>

        {/* Mobile drawer */}
        {mobileOpen ? (
          <button
            type="button"
            className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-[min(18rem,85vw)] border-r border-slate-900/10 bg-white/95 backdrop-blur-xl transition-transform duration-200 md:hidden ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <PortalSidebar
            groups={navGroups}
            title={effectiveSidebarTitle}
            subtitle={effectiveSidebarSubtitle}
            onNavigate={() => setMobileOpen(false)}
            brandLogoDataUrl={effectiveLogo}
            brandAlt={orgName ?? effectiveSidebarTitle ?? "Organization"}
            headerSlot={sidebarHeaderSlot}
            collapsed={collapsed}
            onToggleCollapsed={() => setCollapsed((v) => !v)}
          />
        </aside>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <PortalTopbar
            title={pageTitle}
            showMenuButton
            onMenuClick={() => setMobileOpen((o) => !o)}
            brandLogoDataUrl={effectiveLogo}
            brandAlt={orgName ?? effectiveSidebarTitle ?? "Organization"}
          />
          <main className="min-h-0 flex-1 overflow-y-auto p-4 text-slate-900 md:p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
