"use client";

import { useEffect, useState } from "react";

import { listRuns } from "@/lib/ai-api";

// The number of agent runs waiting for approval, fetched once. Shows nothing when it is 0 or the call fails.
export function ApprovalsCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;
    listRuns("waiting_approval")
      .then((runs) => {
        if (active) setCount(runs.length);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (count === 0) return null;
  return (
    <span
      className="ml-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800"
      title={`${count} waiting for approval`}
      data-testid="nav-approvals-count"
    >
      {count}
    </span>
  );
}
