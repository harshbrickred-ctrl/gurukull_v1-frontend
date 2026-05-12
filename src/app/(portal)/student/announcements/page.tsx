"use client";

import { useEffect, useMemo, useState } from "react";

import { PortalPageChrome } from "@/components/portal/PortalPageChrome";
import { targetMatchesStudent } from "@/lib/demoData/announcementAudience";
import { demoParent, formatInvoiceDate } from "@/lib/demoData/parentPortal";
import { markAdminAnnouncementRead } from "@/lib/demoData/adminAnnouncementsStore";
import { useAdminAnnouncements } from "@/lib/demoData/useAdminAnnouncements";
import {
  markAnnouncementRead,
  readTeacherAnnouncements,
  type DemoTeacherAnnouncement,
} from "@/lib/demoData/teacherAnnouncementsDemo";

export default function StudentAnnouncementsPage() {
  const student = demoParent.children[0]!;
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-teacher-announcements-update", bump);
    window.addEventListener("gurukull-admin-announcements-update", bump);
    setReady(true);
    return () => {
      window.removeEventListener("gurukull-teacher-announcements-update", bump);
      window.removeEventListener("gurukull-admin-announcements-update", bump);
    };
  }, []);

  const announcements = useMemo(() => {
    if (!ready) return [];
    return readTeacherAnnouncements().filter((a) => targetMatchesStudent(a.target, student));
  }, [ready, tick, student]);

  const adminAnnouncements = useAdminAnnouncements().filter((a) => a.audience.studentParent);

  useEffect(() => {
    if (!ready) return;
    // Real read action: when the student opens this view, mark visible announcements as read.
    for (const a of announcements) {
      if (!a.readReceipts[student.id]) markAnnouncementRead(a.id, student.id);
    }
    for (const a of adminAnnouncements) {
      if (!a.readReceipts[student.id]) markAdminAnnouncementRead(a.id, student.id);
    }
  }, [ready, announcements, adminAnnouncements, student.id]);

  return (
    <PortalPageChrome
      title="Announcements"
      description={`Class updates targeted to ${student.classLabel} · Sec ${student.sectionLabel}. Opening this page marks items as read (demo).`}
    >
      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          School admin notices
        </h3>
        {!ready ? (
          <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
            Loading admin notices…
          </div>
        ) : adminAnnouncements.length === 0 ? (
          <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
            No admin notices yet.
          </div>
        ) : (
          <ul className="space-y-3 stagger">
            {adminAnnouncements.map((a) => {
              const read = Boolean(a.readReceipts[student.id]);
              return (
                <li
                  key={a.id}
                  className="glass-medium surface-lift rounded-2xl border border-slate-900/10 px-4 py-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Admin · {a.postedBy}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{a.title}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {read ? (
                        <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-950 ring-1 ring-emerald-500/25">
                          Read
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-500/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-950 ring-1 ring-amber-500/25">
                          Unread
                        </span>
                      )}
                      <time className="text-[11px] text-slate-500" dateTime={a.postedAtISO}>
                        {formatInvoiceDate(a.postedAtISO.slice(0, 10))}
                      </time>
                    </div>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                    {a.body}
                  </p>
                  {a.attachments.length > 0 ? (
                    <p className="mt-2 text-[11px] text-slate-500">
                      Attachments:{" "}
                      <span className="font-medium text-slate-700">
                        {a.attachments.map((x) => x.fileName).join(", ")}
                      </span>
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-10 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Teacher announcements
        </h3>
      {!ready ? (
        <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
          Loading announcements…
        </div>
      ) : announcements.length === 0 ? (
        <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
          No announcements yet.
        </div>
      ) : (
        <ul className="space-y-3 stagger">
          {announcements.map((a) => {
            const read = Boolean(a.readReceipts[student.id]);
            return (
              <li
                key={a.id}
                className="glass-medium surface-lift rounded-2xl border border-slate-900/10 px-4 py-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                      Teacher · {a.postedBy}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{a.title}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {read ? (
                      <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-950 ring-1 ring-emerald-500/25">
                        Read
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-500/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-950 ring-1 ring-amber-500/25">
                        Unread
                      </span>
                    )}
                    <time className="text-[11px] text-slate-500" dateTime={a.postedAtISO}>
                      {formatInvoiceDate(a.postedAtISO.slice(0, 10))}
                    </time>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                  {a.body}
                </p>
                {a.attachments.length > 0 ? (
                  <p className="mt-2 text-[11px] text-slate-500">
                    Attachments:{" "}
                    <span className="font-medium text-slate-700">
                      {a.attachments.map((x) => x.fileName).join(", ")}
                    </span>
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      </section>
    </PortalPageChrome>
  );
}

