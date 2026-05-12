import type { ReactNode } from "react";

type PortalPageChromeProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function PortalPageChrome({
  title,
  description,
  children,
}: PortalPageChromeProps) {
  return (
    <div className="animate-in space-y-4">
      <div className="relative">
        <div className="absolute inset-x-0 -top-2 h-px bg-gradient-to-r from-transparent via-cyan-500/35 to-transparent" />
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          Demo data
        </p>
        <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-900 md:text-xl">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>
      {children}
    </div>
  );
}
