import type { RunStep } from "@/lib/ai-api";
import { formatTime } from "@/lib/format";

const dots: Record<RunStep["status"], string> = {
  done: "bg-green-500",
  failed: "bg-red-500",
  skipped: "bg-slate-300",
};

// A vertical timeline of what a run did. Skipped steps are dimmed; the dot carries the status.
export function RunSteps({ steps }: { steps: RunStep[] }) {
  return (
    <ol className="relative space-y-5 pl-6 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-slate-200">
      {steps.map((s, i) => (
        <li key={i} className={`relative text-sm ${s.status === "skipped" ? "text-slate-500" : ""}`}>
          <span
            aria-hidden
            className={`absolute top-1.5 -left-6 h-[11px] w-[11px] rounded-full ring-4 ring-white ${dots[s.status] ?? dots.skipped}`}
          />
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-medium">
              {s.name}
              {s.status !== "done" && <span className="ml-2 text-xs font-normal text-slate-500">{s.status}</span>}
            </span>
            <span className="shrink-0 text-xs text-slate-400 tabular-nums">{formatTime(s.at)}</span>
          </div>
          <p className="text-slate-600">{s.detail}</p>
        </li>
      ))}
    </ol>
  );
}
