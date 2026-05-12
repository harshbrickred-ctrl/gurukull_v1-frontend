"use client";

import { useEffect, useState } from "react";

import type { DemoParentProfile } from "./parentPortal";
import { getMergedParentProfile } from "./parentProfileStorage";

export function useMergedParentProfile(): DemoParentProfile {
  const [profile, setProfile] = useState<DemoParentProfile>(() =>
    getMergedParentProfile(),
  );

  useEffect(() => {
    const sync = () => setProfile(getMergedParentProfile());
    window.addEventListener("gurukull-parent-profile", sync);
    return () => window.removeEventListener("gurukull-parent-profile", sync);
  }, []);

  return profile;
}
