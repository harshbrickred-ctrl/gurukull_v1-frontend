"use client";

import Image from "next/image";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";

import { EventImageGallery } from "@/components/portal/events/EventImageGallery";
import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import {
  formatEventDateRange,
  formatTimeRange,
  isEventPast,
} from "@/lib/demoData/parentEventsDemo";
import { useSchoolEvents } from "@/lib/demoData/useSchoolEvents";

export default function ParentEventDetailPage() {
  const params = useParams<{ eventId: string }>();
  const eventId = params?.eventId ?? "";
  const events = useSchoolEvents();
  const ev = events.find((e) => e.id === eventId);
  if (!ev) notFound();

  const past = isEventPast(ev);
  const cover = ev.imageUrls[0];
  const time = formatTimeRange(ev);

  return (
    <PortalPageChrome
      title={ev.title}
      description={`${formatEventDateRange(ev)}${time ? ` · ${time}` : ""} · ${ev.venue}`}
    >
      <div className="mb-4 flex flex-wrap gap-3 text-sm">
        <Link
          href="/parent/events"
          className="font-semibold text-cyan-800 underline-offset-2 hover:underline"
        >
          ← All events
        </Link>
        <Link
          href="/parent/events/calendar"
          className="font-semibold text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
        >
          Calendar
        </Link>
      </div>

      <div className="glass-medium surface-lift overflow-hidden rounded-2xl border border-slate-900/10">
        <div className="relative aspect-[21/9] max-h-56 w-full bg-slate-200 sm:max-h-72">
          {cover ? (
            <Image
              src={cover}
              alt=""
              fill
              className="object-cover object-center"
              sizes="(max-width: 768px) 100vw, 896px"
              priority
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                past ? "bg-violet-500/90 text-white" : "bg-cyan-500/95 text-white"
              }`}
            >
              {past ? "Past event" : "Upcoming"}
            </span>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80">
              {ev.category}
            </p>
          </div>
        </div>
        <div className="space-y-4 p-4 sm:p-6">
          <p className="text-sm leading-relaxed text-slate-700">{ev.description}</p>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-slate-900/10 bg-white/60 px-3 py-2">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                When
              </dt>
              <dd className="mt-0.5 font-medium text-slate-900">{formatEventDateRange(ev)}</dd>
              {time ? <dd className="text-xs text-slate-600">{time}</dd> : null}
            </div>
            <div className="rounded-xl border border-slate-900/10 bg-white/60 px-3 py-2">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Where
              </dt>
              <dd className="mt-0.5 font-medium text-slate-900">{ev.venue}</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="mt-8 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Event album ({ev.imageUrls.length} photos)
        </h3>
        <p className="text-xs text-slate-600">
          Tap a thumbnail to view full size. Keyboard: arrows and Esc.
        </p>
        <EventImageGallery imageUrls={ev.imageUrls} title={ev.title} />
      </section>
    </PortalPageChrome>
  );
}
