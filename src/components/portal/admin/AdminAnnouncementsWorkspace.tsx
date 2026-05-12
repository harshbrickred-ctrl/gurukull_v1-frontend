"use client";

import Link from "next/link";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { formatInvoiceDate } from "@/lib/demoData/parentPortal";
import { useAdminAnnouncements } from "@/lib/demoData/useAdminAnnouncements";
import { deleteAdminAnnouncement, type AdminAnnouncement } from "@/lib/demoData/adminAnnouncementsStore";

type AudienceFilter = "ALL" | "STUDENT_PARENT" | "TEACHER" | "BOTH";

function audienceLabel(a: AdminAnnouncement["audience"]): string {
  if (a.studentParent && a.teacher) return "Student/Parent + Teacher";
  if (a.studentParent) return "Student/Parent";
  if (a.teacher) return "Teacher";
  return "None";
}

export function AdminAnnouncementsWorkspace() {
  const all = useAdminAnnouncements();
  const [q, setQ] = useState("");
  const [aud, setAud] = useState<AudienceFilter>("ALL");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return all
      .filter((a) => {
        if (aud === "ALL") return true;
        if (aud === "BOTH") return a.audience.studentParent && a.audience.teacher;
        if (aud === "STUDENT_PARENT") return a.audience.studentParent && !a.audience.teacher;
        if (aud === "TEACHER") return a.audience.teacher && !a.audience.studentParent;
        return true;
      })
      .filter((a) => {
        if (!query) return true;
        const hay = `${a.title} ${a.body} ${a.postedBy}`.toLowerCase();
        return hay.includes(query);
      })
      .sort((a, b) => b.postedAtISO.localeCompare(a.postedAtISO));
  }, [all, q, aud]);

  const counts = useMemo(() => {
    const total = all.length;
    const studentParent = all.filter((a) => a.audience.studentParent && !a.audience.teacher).length;
    const teacher = all.filter((a) => a.audience.teacher && !a.audience.studentParent).length;
    const both = all.filter((a) => a.audience.teacher && a.audience.studentParent).length;
    return { total, studentParent, teacher, both };
  }, [all]);

  function remove(id: string) {
    const ok = confirm("Delete this announcement? (demo)");
    if (!ok) return;
    deleteAdminAnnouncement(id);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Total</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.total}</p>
          <p className="mt-1 text-xs text-slate-600">Admin announcements</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Student/Parent</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.studentParent}</p>
          <p className="mt-1 text-xs text-slate-600">Only student + parent</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Teacher</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.teacher}</p>
          <p className="mt-1 text-xs text-slate-600">Only teachers</p>
        </div>
        <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Both</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{counts.both}</p>
          <p className="mt-1 text-xs text-slate-600">Student/Parent + Teacher</p>
        </div>
      </div>

      <div className="glass-medium surface-lift rounded-2xl border border-slate-900/10 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title/body…"
              className="w-full rounded-xl border border-slate-900/10 bg-white/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-cyan-500/35"
            />
          </div>
          <Link
            href="/admin/announcements/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700"
          >
            <Plus className="h-4 w-4" /> New announcement
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Audience</span>
            <select
              value={aud}
              onChange={(e) => setAud(e.target.value as AudienceFilter)}
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-500/35"
            >
              <option value="ALL">All</option>
              <option value="STUDENT_PARENT">Student/Parent only</option>
              <option value="TEACHER">Teacher only</option>
              <option value="BOTH">Both</option>
            </select>
          </label>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
            No announcements yet.
          </div>
        ) : (
          <ul className="space-y-3 stagger">
            {filtered.map((a) => (
              <li key={a.id} className="glass-medium surface-lift rounded-2xl border border-slate-900/10 px-4 py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                      {audienceLabel(a.audience)} · {a.postedBy}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{a.title}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <time className="text-[11px] text-slate-500" dateTime={a.postedAtISO}>
                      {formatInvoiceDate(a.postedAtISO.slice(0, 10))}
                    </time>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{a.body}</p>
                {a.attachments.length ? (
                  <p className="mt-2 text-[11px] text-slate-500">
                    Attachments:{" "}
                    <span className="font-medium text-slate-700">
                      {a.attachments.map((x) => x.fileName).join(", ")}
                    </span>
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    href={`/admin/announcements/${a.id}/edit`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-900/10 bg-white/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(a.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/20 bg-rose-500/8 px-2.5 py-1.5 text-[11px] font-semibold text-rose-900 hover:bg-rose-500/12"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

