"use client";

import { useEffect, useState } from "react";

import {
  getMergedParentProfile,
  writeParentProfileOverrides,
} from "@/lib/demoData/parentProfileStorage";

const BLOOD_OPTIONS = [
  "A+",
  "A−",
  "B+",
  "B−",
  "AB+",
  "AB−",
  "O+",
  "O−",
] as const;

export function ParentProfileEditor() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [address, setAddress] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const p = getMergedParentProfile();
    setFullName(p.fullName);
    setEmail(p.email);
    setPhone(p.phone);
    setBloodGroup(p.bloodGroup);
    setAddress(p.address);
  }, []);

  useEffect(() => {
    const sync = () => {
      const p = getMergedParentProfile();
      setFullName(p.fullName);
      setEmail(p.email);
      setPhone(p.phone);
      setBloodGroup(p.bloodGroup);
      setAddress(p.address);
    };
    window.addEventListener("gurukull-parent-profile", sync);
    return () => window.removeEventListener("gurukull-parent-profile", sync);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    writeParentProfileOverrides({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      bloodGroup: bloodGroup.trim(),
      address: address.trim(),
    });
    setSaved(true);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-medium surface-lift space-y-5 rounded-2xl border border-slate-900/10 p-5 sm:p-6"
    >
      <p className="text-xs text-slate-600">
        Keep these details accurate for{" "}
        <strong>fee receipts, circulars, emergencies, and pickup</strong>. Demo
        saves only in this browser.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Guardian full name
          </span>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none ring-cyan-500/0 transition focus:ring-2 focus:ring-cyan-500/35"
            autoComplete="name"
          />
        </label>

        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Email
          </span>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none ring-cyan-500/0 transition focus:ring-2 focus:ring-cyan-500/35"
            autoComplete="email"
          />
        </label>

        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Primary contact (mobile)
          </span>
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none ring-cyan-500/0 transition focus:ring-2 focus:ring-cyan-500/35"
            autoComplete="tel"
          />
        </label>

        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Blood group
          </span>
          <select
            required
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none ring-cyan-500/0 transition focus:ring-2 focus:ring-cyan-500/35"
          >
            <option value="" disabled>
              Select
            </option>
            {BLOOD_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>

        <label className="block sm:col-span-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Correspondence address
          </span>
          <textarea
            required
            rows={4}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1.5 w-full resize-y rounded-xl border border-slate-900/15 bg-white/80 px-3 py-2.5 text-sm text-slate-900 outline-none ring-cyan-500/0 transition focus:ring-2 focus:ring-cyan-500/35"
            autoComplete="street-address"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-cyan-700"
        >
          Save changes
        </button>
        {saved ? (
          <p className="text-sm font-medium text-emerald-800">
            Profile updated for this device (demo).
          </p>
        ) : null}
      </div>
    </form>
  );
}
