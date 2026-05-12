import Link from "next/link";
import { CalendarDays, ChevronRight, Megaphone, MessageCircle } from "lucide-react";

const steps = [
  {
    href: "/parent/attendance",
    title: "Attendance",
    description: "See how each child is tracking this month.",
    Icon: CalendarDays,
  },
  {
    href: "/parent/announcements",
    title: "Announcements",
    description: "Catch up on notices from the school office.",
    Icon: Megaphone,
  },
  {
    href: "/parent/messages",
    title: "Messages",
    description: "When teachers write in, their notes land here.",
    Icon: MessageCircle,
  },
] as const;

export function ParentNextStepsCard() {
  return (
    <div className="glass-medium surface-lift rounded-2xl p-4">
      <p className="text-sm font-semibold text-slate-900">What to explore next</p>
      <p className="mt-1 text-xs text-slate-600">
        These modules are wired for demo navigation—pick one to preview the
        experience.
      </p>
      <ul className="mt-4 list-none space-y-2 stagger">
        {steps.map(({ href, title, description, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="group flex items-center gap-3 rounded-xl border border-slate-900/10 bg-white/40 px-3 py-3 motion-safe:transition-[background,transform,border-color,box-shadow] motion-safe:duration-200 hover:-translate-y-0.5 hover:border-cyan-500/20 hover:bg-white/80 hover:shadow-md motion-reduce:hover:translate-y-0"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-900/10 bg-white/80 text-cyan-700 motion-safe:transition-transform motion-safe:duration-200 group-hover:scale-105 motion-reduce:group-hover:scale-100">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-900">
                  {title}
                </span>
                <span className="mt-0.5 block text-xs text-slate-600">
                  {description}
                </span>
              </span>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-slate-400 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-0.5 group-hover:text-cyan-700"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
