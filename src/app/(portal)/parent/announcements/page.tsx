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

export default function ParentAnnouncementsPage() {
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

  const adminAnnouncements = useAdminAnnouncements()
    .filter((a) => a.audience.studentParent)
    .sort((a, b) => b.postedAtISO.localeCompare(a.postedAtISO));

  const teacherAnnouncements = useMemo(() => {
    if (!ready) return [];
    const all = readTeacherAnnouncements();
    const eligible = all.filter((a) =>
      demoParent.children.some((c) => targetMatchesStudent(a.target, c)),
    );
    return eligible;
  }, [ready, tick]);

  return (
    <PortalPageChrome
      title="Announcements"
      description="Admin notices + teacher announcements targeted to your child’s class/section (demo)."
    >
      <section className="space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          School admin notices
        </h3>
        <ul className="space-y-3 stagger">
          {adminAnnouncements.map((item) => (
            <li
              key={item.id}
              className="glass-medium surface-lift rounded-2xl border border-slate-900/10 px-4 py-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                <div className="flex shrink-0 items-center gap-2">
                  {demoParent.children.some((c) => !item.readReceipts[c.id]) ? (
                    <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-900">
                      Unread
                    </span>
                  ) : null}
                  <time
                    className="text-[11px] text-slate-500"
                    dateTime={item.postedAtISO}
                  >
                    {formatInvoiceDate(item.postedAtISO.slice(0, 10))}
                  </time>
                </div>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.body}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    for (const k of demoParent.children) markAdminAnnouncementRead(item.id, k.id);
                  }}
                  className="rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700"
                >
                  Mark read for my child{demoParent.children.length === 1 ? "" : "ren"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10 space-y-3">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Teacher announcements
        </h3>
        {!ready ? (
          <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-500">
            Loading teacher announcements…
          </div>
        ) : teacherAnnouncements.length === 0 ? (
          <div className="rounded-xl border border-slate-900/10 bg-white/50 px-4 py-3 text-sm text-slate-600">
            No teacher announcements yet.
          </div>
        ) : (
          <TeacherAnnouncementsForParent items={teacherAnnouncements} />
        )}
      </section>
    </PortalPageChrome>
  );
}

function TeacherAnnouncementsForParent({ items }: { items: DemoTeacherAnnouncement[] }) {
  const children = demoParent.children;

  return (
    <ul className="space-y-3 stagger">
      {items.map((a) => {
        const eligibleKids = children.filter((c) => targetMatchesStudent(a.target, c));
        const allRead = eligibleKids.every((c) => Boolean(a.readReceipts[c.id]));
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
                {allRead ? (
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

            <p className="mt-3 text-[11px] text-slate-500">
              Applies to:{" "}
              <span className="font-medium text-slate-700">
                {eligibleKids.map((k) => k.fullName).join(" · ")}
              </span>
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  for (const k of eligibleKids) markAnnouncementRead(a.id, k.id);
                }}
                className="rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700"
              >
                Mark read for my child{eligibleKids.length === 1 ? "" : "ren"}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
