import type { AiMeta as AiMetaData } from "@/lib/ai-api";

// Which model answered, and a link to the trace when there is one.
export function AiMeta({ meta }: { meta: AiMetaData }) {
  return (
    <p className="text-xs text-slate-400">
      Answered by <span className="font-mono">{meta.model}</span>
      {meta.trace_url && (
        <>
          {" · "}
          <a href={meta.trace_url} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">
            View trace
          </a>
        </>
      )}
    </p>
  );
}
