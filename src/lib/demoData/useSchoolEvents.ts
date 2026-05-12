"use client";

import { useEffect, useState } from "react";

import { readSchoolEvents, type SchoolEvent } from "./schoolEventsStore";

export function useSchoolEvents(): SchoolEvent[] {
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    window.addEventListener("gurukull-school-events-update", bump);
    setReady(true);
    return () => window.removeEventListener("gurukull-school-events-update", bump);
  }, []);

  return ready ? readSchoolEvents() : [];
}

