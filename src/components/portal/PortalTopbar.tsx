"use client";

import { Menu, Search } from "lucide-react";

type PortalTopbarProps = {
  title: string;
  onMenuClick?: () => void;
  showMenuButton?: boolean;
  brandLogoDataUrl?: string | null;
  brandAlt?: string;
};

export function PortalTopbar({
  title,
  onMenuClick,
  showMenuButton = false,
  brandLogoDataUrl,
  brandAlt = "Organization",
}: PortalTopbarProps) {
  return (
    <header className="topbar-accent-line sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-900/10 bg-white/70 px-4 backdrop-blur-xl md:h-16 md:px-6">
      <div className="flex min-w-0 items-center gap-2">
        {showMenuButton ? (
          <button
            type="button"
            onClick={onMenuClick}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-900/10 bg-white/60 text-slate-700 transition-colors hover:bg-white/90 md:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        ) : null}
        <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 md:text-lg">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search…"
            readOnly
            className="h-10 w-48 rounded-xl border border-slate-900/10 bg-white/60 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 outline-none md:w-64"
          />
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 ring-2 ring-white/80">
          <img
            src={brandLogoDataUrl ?? "/gurukull-mark.svg"}
            alt={brandAlt}
            className="h-7 w-7"
          />
        </div>
      </div>
    </header>
  );
}
