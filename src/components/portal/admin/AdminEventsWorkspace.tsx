"use client";

import Link from "next/link";
import { Plus, Search, Trash2, Pencil } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { formatEventDateRange, formatTimeRange, isEventPast, isEventUpcoming } from "@/lib/demoData/parentEventsDemo";
import {
  deleteSchoolEvent,
  readSchoolEvents,
  type SchoolEvent,
} from "@/lib/demoData/schoolEventsStore";

type WhenFilter = "ALL" | "UPCOMING" | "PAST";

export function AdminEventsWorkspace() {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-school-events-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-school-events-update", bump);
  }, []);

  const events = useMemo(() => (ready ? readSchoolEvents() : []), [ready, tick]);

  const [q, setQ] = useState("");
  const [when, setWhen] = useState<WhenFilter>("ALL");
  const [category, setCategory] = useState<string>("ALL");

  const categories = useMemo(() => {
    const set = new Set(events.map((e) => e.category).filter(Boolean));
    return ["ALL", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [events]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return events
      .filter((e) => (category === "ALL" ? true : e.category === category))
      .filter((e) => {
        if (when === "ALL") return true;
        if (when === "UPCOMING") return isEventUpcoming(e);
        return isEventPast(e);
      })
      .filter((e) => {
        if (!query) return true;
        const hay = `${e.title} ${e.summary} ${e.venue} ${e.category}`.toLowerCase();
        return hay.includes(query);
      })
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
  }, [events, q, when, category]);

  const counts = useMemo(() => {
    const total = events.length;
    const upcoming = events.filter((e) => isEventUpcoming(e)).length;
    const past = total - upcoming;
    const photos = events.reduce((s, e) => s + (e.imageUrls?.length ?? 0), 0);
    return { total, upcoming, past, photos };
  }, [events]);

  function remove(eventId: string) {
    const ok = confirm("Delete this event? (demo)");
    if (!ok) return;
    deleteSchoolEvent(eventId);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Total events</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.total}</p>
          <p className="mt-1 text-xs text-slate-600">Across all categories</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Upcoming</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.upcoming}</p>
          <p className="mt-1 text-xs text-slate-600">Starting today or later</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Past</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.past}</p>
          <p className="mt-1 text-xs text-slate-600">Already concluded</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Photos</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.photos}</p>
          <p className="mt-1 text-xs text-slate-600">Total images attached</p>
        </div>
      </div>

      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, venue, category…"
              className="w-full rounded-xl border border-slate-900/10 bg-white/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </div>
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700"
          >
            <Link href="/admin/events/new" className="inline-flex items-center gap-2">
              <Plus className="h-4 w-4" /> Create event
            </Link>
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">When</span>
            <select
              value={when}
              onChange={(e) => setWhen(e.target.value as WhenFilter)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              <option value="ALL">All</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="PAST">Past</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === "ALL" ? "All categories" : c}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {!ready ? (
        <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
          Loading events…
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-900/10 bg-white/60">
          <table className="w-full min-w-[64rem] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-900/10 bg-slate-50/90 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-3 py-2">Event</th>
                <th className="px-3 py-2">When</th>
                <th className="px-3 py-2">Where</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2 text-right">Images</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10 bg-white/70">
              {filtered.length === 0 ? (
                <tr>
                  <td className="px-3 py-6 text-center text-sm text-slate-600" colSpan={6}>
                    No events match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-900">{ev.title}</p>
                      <p className="text-[11px] text-slate-500">{ev.summary}</p>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">
                      <p className="font-medium text-slate-900">{formatEventDateRange(ev)}</p>
                      {formatTimeRange(ev) ? (
                        <p className="text-[11px] text-slate-500">{formatTimeRange(ev)}</p>
                      ) : null}
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        {isEventPast(ev) ? "Past" : "Upcoming"}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">{ev.venue}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">{ev.category}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs text-slate-600">{ev.imageUrls.length}</td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-900/10 bg-white/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Link
                            href={`/admin/events/${ev.id}/edit`}
                            className="inline-flex items-center gap-1"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Link>
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(ev.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/20 bg-rose-500/8 px-2.5 py-1.5 text-[11px] font-semibold text-rose-900 hover:bg-rose-500/12"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}

