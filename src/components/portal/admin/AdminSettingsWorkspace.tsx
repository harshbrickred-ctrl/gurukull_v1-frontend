"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  Building2,
  CalendarRange,
  Download,
  Globe2,
  ImagePlus,
  Plug,
  RefreshCcw,
  Save,
  ScrollText,
  Shield,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";

import {
  ADMIN_SETTINGS_EVENT,
  type AdminSettings,
  type WeekdayCode,
  WEEKDAY_OPTIONS,
  defaultAdminSettings,
  readAdminSettings,
  resetAdminSettings,
  writeAdminSettings,
} from "@/lib/demoData/adminSettingsStore";

const TIMEZONES = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Europe/London",
  "America/New_York",
  "UTC",
] as const;

const LOCALES = ["en-IN", "en-US", "hi-IN"] as const;

function timezoneOptions(current: string): string[] {
  const base: string[] = [...TIMEZONES];
  if (!base.includes(current)) base.unshift(current);
  return base;
}

function SectionCard({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white/80 shadow-sm shadow-slate-900/5 backdrop-blur">
      <div className="flex items-start gap-3 border-b border-slate-900/10 bg-gradient-to-r from-slate-50 to-white px-4 py-3">
        <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-900/10 bg-white text-slate-700">
          {icon}
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-600">{subtitle}</p>
        </div>
      </div>
      <div className="space-y-3 p-4">{children}</div>
    </section>
  );
}

function FieldRow({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}

function Label({
  htmlFor,
  children,
}: {
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="text-[11px] font-semibold text-slate-700">
      {children}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`mt-1 w-full rounded-lg border border-slate-900/10 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-cyan-500/30 placeholder:text-slate-400 focus:ring-2 ${props.className ?? ""}`}
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`mt-1 w-full rounded-lg border border-slate-900/10 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-cyan-500/30 focus:ring-2 ${props.className ?? ""}`}
    />
  );
}

function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`mt-1 w-full rounded-lg border border-slate-900/10 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-cyan-500/30 placeholder:text-slate-400 focus:ring-2 ${props.className ?? ""}`}
    />
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-900/10 bg-slate-50/80 px-3 py-2 text-left hover:bg-slate-50"
    >
      <span className="text-xs font-medium text-slate-800">{label}</span>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-slate-900/10 transition ${
          checked ? "bg-cyan-600" : "bg-white"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 translate-x-1 rounded-full bg-white shadow transition ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
    </button>
  );
}

export function AdminSettingsWorkspace() {
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<AdminSettings>(() => defaultAdminSettings());
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    setDraft(readAdminSettings());
    setReady(true);
  }, []);

  useEffect(() => {
    const onExt = () => setDraft(readAdminSettings());
    window.addEventListener(ADMIN_SETTINGS_EVENT, onExt);
    return () => window.removeEventListener(ADMIN_SETTINGS_EVENT, onExt);
  }, []);

  const persist = useCallback(() => {
    writeAdminSettings(draft);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1600);
  }, [draft]);

  const discard = useCallback(() => {
    setDraft(readAdminSettings());
  }, []);

  const restoreDefaults = useCallback(() => {
    if (!window.confirm("Restore all settings to demo defaults? This cannot be undone.")) return;
    resetAdminSettings();
    setDraft(readAdminSettings());
  }, []);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admin-settings-${draft.school.shortName.toLowerCase() || "school"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [draft]);

  const toggleWorkingDay = useCallback((code: WeekdayCode) => {
    setDraft((d) => {
      const has = d.academic.workingDays.includes(code);
      const nextDays = has
        ? d.academic.workingDays.filter((x) => x !== code)
        : [...d.academic.workingDays, code];
      return { ...d, academic: { ...d.academic, workingDays: nextDays } };
    });
  }, []);

  const updatedLabel = useMemo(() => {
    try {
      return new Date(draft.updatedAtISO).toLocaleString();
    } catch {
      return draft.updatedAtISO;
    }
  }, [draft.updatedAtISO]);

  if (!ready) {
    return (
      <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-6 text-sm text-slate-600">
        Loading settings…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {draft.portal.maintenanceMode ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-semibold">Maintenance mode is on</p>
          <p className="mt-1 text-xs text-amber-900/90">{draft.portal.maintenanceMessage}</p>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-900/10 bg-gradient-to-br from-white to-slate-50 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500">Institution</p>
          <p className="truncate text-base font-semibold text-slate-900">{draft.school.legalName}</p>
          <p className="text-xs text-slate-600">
            Session {draft.academic.sessionLabel} · Last saved {updatedLabel}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={discard}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <RefreshCcw className="h-3.5 w-3.5" /> Discard
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </button>
          <button
            type="button"
            onClick={restoreDefaults}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-100"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Restore defaults
          </button>
          <button
            type="button"
            onClick={persist}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Save className="h-3.5 w-3.5" /> Save all
          </button>
        </div>
      </div>

      {savedFlash ? (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
          Settings saved to this browser (localStorage).
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard
          icon={<Building2 className="h-4 w-4" />}
          title="School profile"
          subtitle="Legal identity, board affiliation, and public codes used on records."
        >
          <FieldRow>
            <div>
              <Label htmlFor="legalName">Legal name</Label>
              <Input
                id="legalName"
                value={draft.school.legalName}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, school: { ...d.school, legalName: e.target.value } }))
                }
              />
            </div>
            <div>
              <Label htmlFor="shortName">Short name</Label>
              <Input
                id="shortName"
                value={draft.school.shortName}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, school: { ...d.school, shortName: e.target.value } }))
                }
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="board">Board / affiliation</Label>
              <Input
                id="board"
                value={draft.school.board}
                onChange={(e) => setDraft((d) => ({ ...d, school: { ...d.school, board: e.target.value } }))}
              />
            </div>
            <div>
              <Label htmlFor="boardReg">Registration number</Label>
              <Input
                id="boardReg"
                value={draft.school.boardRegistrationNo}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, school: { ...d.school, boardRegistrationNo: e.target.value } }))
                }
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="affTo">Affiliation valid to</Label>
              <Input
                id="affTo"
                type="date"
                value={draft.school.affiliationValidTo}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    school: { ...d.school, affiliationValidTo: e.target.value },
                  }))
                }
              />
            </div>
            <div>
              <Label htmlFor="scode">School / UDISE code</Label>
              <Input
                id="scode"
                value={draft.school.schoolCode}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, school: { ...d.school, schoolCode: e.target.value } }))
                }
              />
            </div>
          </FieldRow>
          <div>
            <Label htmlFor="web">Website</Label>
            <Input
              id="web"
              value={draft.school.websiteUrl}
              onChange={(e) =>
                setDraft((d) => ({ ...d, school: { ...d.school, websiteUrl: e.target.value } }))
              }
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={<ScrollText className="h-4 w-4" />}
          title="Contact & campus"
          subtitle="Printed on letters, fee receipts, and compliance filings."
        >
          <FieldRow>
            <div className="sm:col-span-2">
              <Label htmlFor="a1">Address line 1</Label>
              <Input
                id="a1"
                value={draft.contact.addressLine1}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, contact: { ...d.contact, addressLine1: e.target.value } }))
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="a2">Address line 2</Label>
              <Input
                id="a2"
                value={draft.contact.addressLine2}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, contact: { ...d.contact, addressLine2: e.target.value } }))
                }
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={draft.contact.city}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, contact: { ...d.contact, city: e.target.value } }))
                }
              />
            </div>
            <div>
              <Label htmlFor="state">State / UT</Label>
              <Input
                id="state"
                value={draft.contact.state}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, contact: { ...d.contact, state: e.target.value } }))
                }
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="pin">PIN / ZIP</Label>
              <Input
                id="pin"
                value={draft.contact.pincode}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, contact: { ...d.contact, pincode: e.target.value } }))
                }
              />
            </div>
            <div>
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                value={draft.contact.country}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, contact: { ...d.contact, country: e.target.value } }))
                }
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="principal">Principal / head of school</Label>
              <Input
                id="principal"
                value={draft.contact.principalName}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, contact: { ...d.contact, principalName: e.target.value } }))
                }
              />
            </div>
            <div>
              <Label htmlFor="poffice">Office phone</Label>
              <Input
                id="poffice"
                value={draft.contact.phoneOffice}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, contact: { ...d.contact, phoneOffice: e.target.value } }))
                }
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="padm">Admissions phone</Label>
              <Input
                id="padm"
                value={draft.contact.phoneAdmissions}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, contact: { ...d.contact, phoneAdmissions: e.target.value } }))
                }
              />
            </div>
            <div>
              <Label htmlFor="egen">General email</Label>
              <Input
                id="egen"
                type="email"
                value={draft.contact.emailGeneral}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, contact: { ...d.contact, emailGeneral: e.target.value } }))
                }
              />
            </div>
          </FieldRow>
          <div>
            <Label htmlFor="eacc">Accounts / fees email</Label>
            <Input
              id="eacc"
              type="email"
              value={draft.contact.emailAccounts}
              onChange={(e) =>
                setDraft((d) => ({ ...d, contact: { ...d.contact, emailAccounts: e.target.value } }))
              }
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={<CalendarRange className="h-4 w-4" />}
          title="Academic calendar & day"
          subtitle="Defines the working year model for timetables, attendance, and terms."
        >
          <FieldRow>
            <div>
              <Label htmlFor="sess">Session label</Label>
              <Input
                id="sess"
                value={draft.academic.sessionLabel}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, academic: { ...d.academic, sessionLabel: e.target.value } }))
                }
              />
            </div>
            <div>
              <Label>Working week</Label>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {WEEKDAY_OPTIONS.map((w) => {
                  const on = draft.academic.workingDays.includes(w.code);
                  return (
                    <button
                      key={w.code}
                      type="button"
                      onClick={() => toggleWorkingDay(w.code)}
                      className={`rounded-lg border px-2 py-1 text-[10px] font-semibold ${
                        on
                          ? "border-cyan-500/40 bg-cyan-50 text-cyan-900"
                          : "border-slate-900/10 bg-white text-slate-600"
                      }`}
                    >
                      {w.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="sd">Session starts</Label>
              <Input
                id="sd"
                type="date"
                value={draft.academic.sessionStartISO}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    academic: { ...d.academic, sessionStartISO: e.target.value },
                  }))
                }
              />
            </div>
            <div>
              <Label htmlFor="ed">Session ends</Label>
              <Input
                id="ed"
                type="date"
                value={draft.academic.sessionEndISO}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    academic: { ...d.academic, sessionEndISO: e.target.value },
                  }))
                }
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="bell">Default first bell</Label>
              <Input
                id="bell"
                type="time"
                value={draft.academic.defaultBellStart}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    academic: { ...d.academic, defaultBellStart: e.target.value },
                  }))
                }
              />
            </div>
            <div>
              <Label htmlFor="pd">Periods per day</Label>
              <Input
                id="pd"
                type="number"
                min={1}
                max={12}
                value={draft.academic.periodsPerDay}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    academic: { ...d.academic, periodsPerDay: Number(e.target.value) },
                  }))
                }
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="pm">Period length (minutes)</Label>
              <Input
                id="pm"
                type="number"
                min={20}
                max={120}
                value={draft.academic.periodMinutes}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    academic: { ...d.academic, periodMinutes: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div>
              <Label htmlFor="am">Assembly buffer (minutes)</Label>
              <Input
                id="am"
                type="number"
                min={0}
                max={60}
                value={draft.academic.assemblyMinutes}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    academic: { ...d.academic, assemblyMinutes: Number(e.target.value) },
                  }))
                }
              />
            </div>
          </FieldRow>
        </SectionCard>

        <SectionCard
          icon={<Globe2 className="h-4 w-4" />}
          title="Regional & compliance"
          subtitle="Locale for dates, currency labels, and tax identifiers on invoices."
        >
          <FieldRow>
            <div>
              <Label htmlFor="tz">Timezone</Label>
              <Select
                id="tz"
                value={draft.regional.timezone}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, regional: { ...d.regional, timezone: e.target.value } }))
                }
              >
                {timezoneOptions(draft.regional.timezone).map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="loc">Locale</Label>
              <Select
                id="loc"
                value={draft.regional.locale}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, regional: { ...d.regional, locale: e.target.value } }))
                }
              >
                {LOCALES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </Select>
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="df">Date format</Label>
              <Select
                id="df"
                value={draft.regional.dateFormat}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    regional: {
                      ...d.regional,
                      dateFormat: e.target.value as AdminSettings["regional"]["dateFormat"],
                    },
                  }))
                }
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="ccy">Currency code</Label>
              <Input
                id="ccy"
                value={draft.regional.currencyCode}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, regional: { ...d.regional, currencyCode: e.target.value } }))
                }
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="taxL">Tax ID label</Label>
              <Input
                id="taxL"
                value={draft.regional.taxIdLabel}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, regional: { ...d.regional, taxIdLabel: e.target.value } }))
                }
              />
            </div>
            <div>
              <Label htmlFor="taxV">Tax ID value</Label>
              <Input
                id="taxV"
                value={draft.regional.taxIdValue}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, regional: { ...d.regional, taxIdValue: e.target.value } }))
                }
              />
            </div>
          </FieldRow>
        </SectionCard>

        <SectionCard
          icon={<Wallet className="h-4 w-4" />}
          title="Fees & receipts"
          subtitle="Default due dates and late-fee policy used by finance workflows."
        >
          <FieldRow>
            <div>
              <Label htmlFor="due">Default due day (month)</Label>
              <Input
                id="due"
                type="number"
                min={1}
                max={28}
                value={draft.finance.defaultFeeDueDayOfMonth}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    finance: { ...d.finance, defaultFeeDueDayOfMonth: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div>
              <Label htmlFor="grace">Grace days before late fee</Label>
              <Input
                id="grace"
                type="number"
                min={0}
                max={30}
                value={draft.finance.lateFeeGraceDays}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    finance: { ...d.finance, lateFeeGraceDays: Number(e.target.value) },
                  }))
                }
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div>
              <Label htmlFor="late">Late fee (% / month)</Label>
              <Input
                id="late"
                type="number"
                min={0}
                max={10}
                step={0.25}
                value={draft.finance.lateFeePercentPerMonth}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    finance: { ...d.finance, lateFeePercentPerMonth: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div>
              <Label htmlFor="rcp">Receipt number prefix</Label>
              <Input
                id="rcp"
                value={draft.finance.receiptPrefix}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, finance: { ...d.finance, receiptPrefix: e.target.value } }))
                }
              />
            </div>
          </FieldRow>
        </SectionCard>

        <SectionCard
          icon={<Bell className="h-4 w-4" />}
          title="Notifications"
          subtitle="Controls which operational emails are generated in a full deployment."
        >
          <FieldRow>
            <div>
              <Label htmlFor="hr">Daily digest hour (local)</Label>
              <Input
                id="hr"
                type="number"
                min={0}
                max={23}
                value={draft.notifications.emailDigestHourLocal}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    notifications: {
                      ...d.notifications,
                      emailDigestHourLocal: Number(e.target.value),
                    },
                  }))
                }
              />
            </div>
            <div className="flex items-end">
              <Toggle
                label="SMS gateway (demo flag)"
                checked={draft.notifications.smsGatewayEnabled}
                onChange={(v) =>
                  setDraft((d) => ({ ...d, notifications: { ...d.notifications, smsGatewayEnabled: v } }))
                }
              />
            </div>
          </FieldRow>
          <div className="grid gap-2 sm:grid-cols-2">
            <Toggle
              label="Fee reminder emails"
              checked={draft.notifications.notifyFeeReminders}
              onChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  notifications: { ...d.notifications, notifyFeeReminders: v },
                }))
              }
            />
            <Toggle
              label="Teacher leave → admin"
              checked={draft.notifications.notifyLeaveTeacherToAdmin}
              onChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  notifications: { ...d.notifications, notifyLeaveTeacherToAdmin: v },
                }))
              }
            />
            <Toggle
              label="Teacher meeting requests"
              checked={draft.notifications.notifyTeacherMeetingRequests}
              onChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  notifications: { ...d.notifications, notifyTeacherMeetingRequests: v },
                }))
              }
            />
            <Toggle
              label="Announcement publish alerts"
              checked={draft.notifications.notifyAnnouncementPublish}
              onChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  notifications: { ...d.notifications, notifyAnnouncementPublish: v },
                }))
              }
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={<Shield className="h-4 w-4" />}
          title="Security & uploads"
          subtitle="Session policy and attachment limits for parent and staff uploads."
        >
          <FieldRow>
            <div>
              <Label htmlFor="sto">Admin session timeout (minutes)</Label>
              <Input
                id="sto"
                type="number"
                min={5}
                max={240}
                value={draft.security.adminSessionTimeoutMinutes}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    security: { ...d.security, adminSessionTimeoutMinutes: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div>
              <Label htmlFor="mb">Max attachment size (MB)</Label>
              <Input
                id="mb"
                type="number"
                min={1}
                max={25}
                value={draft.security.maxAttachmentMb}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    security: { ...d.security, maxAttachmentMb: Number(e.target.value) },
                  }))
                }
              />
            </div>
          </FieldRow>
          <div className="grid gap-2 sm:grid-cols-2">
            <Toggle
              label="Require MFA for admins (demo)"
              checked={draft.security.requireMfaForAdmins}
              onChange={(v) =>
                setDraft((d) => ({ ...d, security: { ...d.security, requireMfaForAdmins: v } }))
              }
            />
            <Toggle
              label="Allow parent file uploads"
              checked={draft.security.allowParentFileUploads}
              onChange={(v) =>
                setDraft((d) => ({ ...d, security: { ...d.security, allowParentFileUploads: v } }))
              }
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={<ImagePlus className="h-4 w-4" />}
          title="Branding"
          subtitle="Logo used on PDFs, portal headers, and printed challans (stored locally in demo)."
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-slate-900/10 bg-slate-50 text-[10px] text-slate-500">
              {draft.branding.logoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={draft.branding.logoDataUrl} alt="Logo" className="h-full w-full object-contain" />
              ) : (
                <span className="px-2 text-center">No logo</span>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <Label htmlFor="logo">Upload logo</Label>
              <input
                id="logo"
                type="file"
                accept="image/*"
                className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border file:border-slate-900/10 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const url = typeof reader.result === "string" ? reader.result : null;
                    setDraft((d) => ({ ...d, branding: { ...d.branding, logoDataUrl: url } }));
                  };
                  reader.readAsDataURL(f);
                }}
              />
              <button
                type="button"
                className="text-xs font-semibold text-rose-700 hover:underline"
                onClick={() => setDraft((d) => ({ ...d, branding: { ...d.branding, logoDataUrl: null } }))}
              >
                Remove logo
              </button>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={<SlidersHorizontal className="h-4 w-4" />}
          title="Portal behaviour"
          subtitle="Operational messaging shown on entry points (demo-only toggles)."
        >
          <Toggle
            label="Maintenance mode banner"
            checked={draft.portal.maintenanceMode}
            onChange={(v) =>
              setDraft((d) => ({ ...d, portal: { ...d.portal, maintenanceMode: v } }))
            }
          />
          <div>
            <Label htmlFor="mm">Maintenance message</Label>
            <TextArea
              id="mm"
              rows={3}
              value={draft.portal.maintenanceMessage}
              onChange={(e) =>
                setDraft((d) => ({ ...d, portal: { ...d.portal, maintenanceMessage: e.target.value } }))
              }
            />
          </div>
          <Toggle
            label='Show “Demo data” hints in portal chrome'
            checked={draft.portal.showDemoWatermark}
            onChange={(v) =>
              setDraft((d) => ({ ...d, portal: { ...d.portal, showDemoWatermark: v } }))
            }
          />
          <div>
            <Label htmlFor="wl">Landing blurb</Label>
            <TextArea
              id="wl"
              rows={3}
              value={draft.portal.defaultLandingMessage}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  portal: { ...d.portal, defaultLandingMessage: e.target.value },
                }))
              }
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={<Plug className="h-4 w-4" />}
          title="Integrations (demo status)"
          subtitle="Shows how external systems would appear in production; values are illustrative only."
        >
          <FieldRow>
            <div>
              <Label>Payments</Label>
              <Input value={draft.integrations.paymentGatewayLabel} readOnly />
              <Select
                className="mt-2"
                value={draft.integrations.paymentGatewayStatus}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    integrations: {
                      ...d.integrations,
                      paymentGatewayStatus: e.target.value as AdminSettings["integrations"]["paymentGatewayStatus"],
                    },
                  }))
                }
              >
                <option value="NOT_CONNECTED">Not connected</option>
                <option value="SANDBOX">Sandbox</option>
                <option value="LIVE">Live</option>
              </Select>
            </div>
            <div>
              <Label>SMS</Label>
              <Input value={draft.integrations.smsProviderLabel} readOnly />
              <Select
                className="mt-2"
                value={draft.integrations.smsProviderStatus}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    integrations: {
                      ...d.integrations,
                      smsProviderStatus: e.target.value as AdminSettings["integrations"]["smsProviderStatus"],
                    },
                  }))
                }
              >
                <option value="NOT_CONNECTED">Not connected</option>
                <option value="CONFIGURED">Configured</option>
              </Select>
            </div>
          </FieldRow>
          <div>
            <Label>Email</Label>
            <Input value={draft.integrations.emailProviderLabel} readOnly />
            <Select
              className="mt-2"
              value={draft.integrations.emailProviderStatus}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  integrations: {
                    ...d.integrations,
                    emailProviderStatus: e.target.value as AdminSettings["integrations"]["emailProviderStatus"],
                  },
                }))
              }
            >
              <option value="NOT_CONNECTED">Not connected</option>
              <option value="CONFIGURED">Configured</option>
            </Select>
          </div>
        </SectionCard>

        <SectionCard
          icon={<ScrollText className="h-4 w-4" />}
          title="Data lifecycle"
          subtitle="Retention targets and export hygiene for audits (demo fields)."
        >
          <FieldRow>
            <div>
              <Label htmlFor="ret">Audit log retention (days)</Label>
              <Input
                id="ret"
                type="number"
                min={30}
                max={3650}
                value={draft.data.auditRetentionDays}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    data: { ...d.data, auditRetentionDays: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div>
              <Label htmlFor="bu">Weekly backup reminder</Label>
              <Select
                id="bu"
                value={draft.data.backupReminderWeekday}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    data: { ...d.data, backupReminderWeekday: e.target.value as WeekdayCode },
                  }))
                }
              >
                {WEEKDAY_OPTIONS.map((w) => (
                  <option key={w.code} value={w.code}>
                    {w.label}
                  </option>
                ))}
              </Select>
            </div>
          </FieldRow>
          <Toggle
            label="Anonymize names in CSV exports (demo)"
            checked={draft.data.anonymizeExports}
            onChange={(v) => setDraft((d) => ({ ...d, data: { ...d.data, anonymizeExports: v } }))}
          />
        </SectionCard>
      </div>
    </div>
  );
}
