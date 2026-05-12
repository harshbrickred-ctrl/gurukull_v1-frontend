import type { FeeStatus } from "@/lib/demoData/parentPortal";

const styles: Record<
  FeeStatus,
  { className: string; label: string }
> = {
  PAID: {
    className: "bg-emerald-500/12 text-emerald-800",
    label: "Paid",
  },
  DUE: {
    className: "bg-amber-500/12 text-amber-800",
    label: "Due",
  },
  OVERDUE: {
    className: "bg-rose-500/12 text-rose-800",
    label: "Overdue",
  },
};

export function FeeStatusBadge({ status }: { status: FeeStatus }) {
  const s = styles[status];
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${s.className}`}
    >
      {s.label}
    </span>
  );
}
