import type { ReactNode } from "react";

type StatCardProps = {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
};

export function StatCard({ label, value, hint, icon }: StatCardProps) {
  return (
    <div className="glass-medium surface-lift group rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
            {value}
          </p>
          {hint ? (
            <p className="mt-1 text-xs text-slate-600">{hint}</p>
          ) : null}
        </div>
        {icon ? (
          <div className="icon-chip-pulse flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-900/10 bg-white/60 text-cyan-700 transition-transform duration-300 group-hover:scale-105 [&>svg]:h-[52px] [&>svg]:w-[52px] [&>svg]:max-h-none [&>svg]:max-w-none">
            {icon}
          </div>
        ) : null}
      </div>
    </div>
  );
}
