"use client";

import { useEffect, useState } from "react";

import { ArtFeesDue } from "@/components/portal/art/ParentHomeStatArt";
import { StatCard } from "@/components/portal/StatCard";
import { readAllStudentMonthPayments } from "@/lib/demoData/feeStudentMonthSession";
import { formatINR } from "@/lib/demoData/parentPortal";
import { parentFeesTotalOutstanding } from "@/lib/demoData/parentFeesWorkflow";

function useMonthOutstandingTotal() {
  const [total, setTotal] = useState(() =>
    parentFeesTotalOutstanding(readAllStudentMonthPayments()),
  );

  useEffect(() => {
    const sync = () =>
      setTotal(parentFeesTotalOutstanding(readAllStudentMonthPayments()));
    sync();
    window.addEventListener("gurukull-fee-demo-update", sync);
    return () => window.removeEventListener("gurukull-fee-demo-update", sync);
  }, []);

  return total;
}

export function ParentFeesStatCard() {
  const total = useMonthOutstandingTotal();
  const hint =
    total === 0
      ? "All children current on monthly ledger (demo)"
      : "Open Fees → pick a child to pay";

  return (
    <StatCard
      label="Fees due"
      value={`₹${formatINR(total)}`}
      hint={hint}
      icon={<ArtFeesDue />}
    />
  );
}
