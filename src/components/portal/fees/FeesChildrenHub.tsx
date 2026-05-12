"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { readAllStudentMonthPayments } from "@/lib/demoData/feeStudentMonthSession";
import {
  FEES_ACADEMIC_YEAR_LABEL,
  nextDueHintFromRows,
  outstandingINRForStudent,
  parentFeesTotalOutstanding,
} from "@/lib/demoData/parentFeesWorkflow";
import { formatINR } from "@/lib/demoData/parentPortal";
import type { DemoStudent } from "@/lib/demoData/parentPortal";

function useFeeSessionBump(): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    const bump = () => setV((x) => x + 1);
    window.addEventListener("gurukull-fee-demo-update", bump);
    return () => window.removeEventListener("gurukull-fee-demo-update", bump);
  }, []);
  return v;
}

export function FeesChildrenHub({ students }: { students: DemoStudent[] }) {
  useFeeSessionBump();
  const session = readAllStudentMonthPayments();

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-600">
        Choose a child to see their <strong>class fee structure</strong>, a{" "}
        <strong>month-by-month ledger</strong> for academic year{" "}
        {FEES_ACADEMIC_YEAR_LABEL} (demo), and pay{" "}
        <strong>outstanding instalments</strong> in one place.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 stagger">
        {students.map((s) => {
          const due = outstandingINRForStudent(s.id, session);
          const hint = nextDueHintFromRows(s.id, session);
          return (
            <Link
              key={s.id}
              href={`/parent/fees/student/${s.id}`}
              className="group glass-medium surface-lift flex overflow-hidden rounded-2xl border border-slate-900/10 outline-none ring-cyan-500/0 transition-[transform,box-shadow,ring-color] duration-200 focus-visible:ring-2 focus-visible:ring-cyan-500/40"
            >
              <div className="relative h-[5.25rem] w-20 shrink-0 sm:h-auto sm:min-h-[7rem] sm:w-24">
                <Image
                  src={s.photoUrl}
                  alt=""
                  fill
                  className="object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                  sizes="96px"
                  aria-hidden
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-4">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {s.fullName}
                </p>
                <p className="text-[11px] text-slate-500">
                  {s.classLabel} · Sec {s.sectionLabel}
                </p>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-lg font-bold tabular-nums text-slate-900">
                    ₹{formatINR(due)}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                    Outstanding
                  </span>
                </div>
                <p className="truncate text-[10px] text-slate-500">{hint}</p>
                <span className="text-xs font-semibold text-cyan-800 group-hover:underline">
                  Open fee desk →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
      <p className="rounded-lg border border-slate-900/10 bg-white/50 px-3 py-2 text-[11px] text-slate-600">
        Combined outstanding (all children):{" "}
        <strong className="text-slate-900">
          ₹{formatINR(parentFeesTotalOutstanding(session))}
        </strong>
        . Demo payments are saved in this browser only.
      </p>
    </div>
  );
}
