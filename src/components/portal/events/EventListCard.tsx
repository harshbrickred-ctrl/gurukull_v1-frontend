import Image from "next/image";
import Link from "next/link";

import {
  formatEventDateRange,
  formatTimeRange,
  type DemoSchoolEvent,
} from "@/lib/demoData/parentEventsDemo";

export function EventListCard({
  ev,
  variant,
}: {
  ev: DemoSchoolEvent;
  variant: "upcoming" | "past";
}) {
  const cover = ev.imageUrls[0];
  const time = formatTimeRange(ev);

  return (
    <Link
      href={`/parent/events/${ev.id}`}
      className="group glass-medium surface-lift flex overflow-hidden rounded-2xl border border-slate-900/10 outline-none ring-cyan-500/0 transition-[transform,box-shadow,ring-color] duration-200 focus-visible:ring-2 focus-visible:ring-cyan-500/40 sm:flex-row"
    >
      <div className="relative aspect-[16/10] w-full shrink-0 sm:aspect-auto sm:h-auto sm:w-40 sm:min-h-[9rem] md:w-48">
        <Image
          src={cover}
          alt=""
          fill
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 100vw, 192px"
          aria-hidden
        />
        <span
          className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide shadow ${
            variant === "upcoming"
              ? "bg-cyan-600/95 text-white"
              : "bg-violet-600/90 text-white"
          }`}
        >
          {variant === "upcoming" ? "Upcoming" : "Past"}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-4">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          {ev.category}
        </p>
        <p className="line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-cyan-950 sm:text-base">
          {ev.title}
        </p>
        <p className="line-clamp-2 text-xs text-slate-600">{ev.summary}</p>
        <p className="mt-1 text-[11px] text-slate-500">
          {formatEventDateRange(ev)}
          {time ? ` · ${time}` : ""}
        </p>
        <p className="text-[11px] text-slate-500">{ev.venue}</p>
        <span className="mt-2 text-xs font-semibold text-cyan-800 group-hover:underline">
          View photos & details →
        </span>
      </div>
    </Link>
  );
}
