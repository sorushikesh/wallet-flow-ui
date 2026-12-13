import type { RunStatus } from "@/lib/ai-api";

const styles: Record<RunStatus, string> = {
  running: "bg-blue-100 text-blue-800",
  waiting_approval: "bg-amber-100 text-amber-800",
  approved: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  rejected: "bg-slate-100 text-slate-700",
  failed: "bg-red-100 text-red-800",
};

export function RunStatusBadge({ status }: { status: RunStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${styles[status] ?? styles.rejected}`}>
      {status.replace("_", " ")}
    </span>
  );
}
