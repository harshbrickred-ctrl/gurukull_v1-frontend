import Image from "next/image";

import { formatInvoiceDate, type DemoStudent } from "@/lib/demoData/parentPortal";

function ReadRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-slate-900/8 py-3 last:border-b-0 sm:grid sm:grid-cols-[minmax(0,11rem)_1fr] sm:gap-4">
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-slate-900 sm:mt-0 sm:text-right sm:font-normal sm:text-left">
        {value}
      </dd>
    </div>
  );
}

type StudentProfileReadOnlyViewProps = {
  student: DemoStudent;
  schoolName: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  correspondenceAddress: string;
};

export function StudentProfileReadOnlyView({
  student,
  schoolName,
  guardianName,
  guardianPhone,
  guardianEmail,
  correspondenceAddress,
}: StudentProfileReadOnlyViewProps) {
  const dobLabel = student.dateOfBirthISO
    ? formatInvoiceDate(student.dateOfBirthISO)
    : "—";
  const blood = student.bloodGroup ?? "—";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-amber-500/25 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
        <p className="font-semibold">Read-only profile</p>
        <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
          You can review what the school has on file. Updates are made by your parent or guardian, your
          class teacher, or the school office—not from this screen.
        </p>
      </div>

      <div className="glass-medium surface-lift overflow-hidden rounded-2xl border border-slate-900/10">
        <div className="border-b border-slate-900/10 bg-white/50 px-4 py-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Your details
          </span>
        </div>
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
          <div className="relative mx-auto h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-slate-900/10 bg-slate-100 sm:mx-0">
            <Image
              src={student.photoUrl}
              alt=""
              fill
              sizes="112px"
              className="object-cover object-top"
              priority
            />
          </div>
          <dl className="min-w-0 flex-1 divide-y divide-slate-900/8">
            <ReadRow label="Full name" value={student.fullName} />
            <ReadRow label="Student ID" value={student.id} />
            <ReadRow label="Admission no." value={student.admissionNo} />
            <ReadRow label="Class & section" value={`${student.classLabel} · Section ${student.sectionLabel}`} />
            <ReadRow label="Roll number" value={student.rollNo} />
            <ReadRow label="Age (on file)" value={`${student.ageYears} years`} />
            <ReadRow label="Date of birth" value={dobLabel} />
            <ReadRow label="Blood group" value={blood} />
          </dl>
        </div>
      </div>

      <div className="glass-medium surface-lift overflow-hidden rounded-2xl border border-slate-900/10">
        <div className="border-b border-slate-900/10 bg-white/50 px-4 py-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            School
          </span>
        </div>
        <dl className="px-4">
          <ReadRow label="School name" value={schoolName} />
        </dl>
      </div>

      <div className="glass-medium surface-lift overflow-hidden rounded-2xl border border-slate-900/10">
        <div className="border-b border-slate-900/10 bg-white/50 px-4 py-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Guardian & contact (on file)
          </span>
        </div>
        <dl className="px-4">
          <ReadRow label="Primary guardian" value={guardianName} />
          <ReadRow label="Phone" value={guardianPhone} />
          <ReadRow label="Email" value={guardianEmail} />
          <div className="border-b border-slate-900/8 py-3 last:border-b-0 sm:grid sm:grid-cols-[minmax(0,11rem)_1fr] sm:gap-4">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Address</dt>
            <dd className="mt-0.5 whitespace-pre-line text-sm text-slate-900 sm:mt-0">{correspondenceAddress}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
