// Shown instead of an error when a feature's endpoint is not on the backend yet (it answers 404).
export function ComingSoon({ feature, topic, topicName, does }: { feature: string; topic: number; topicName: string; does: string }) {
  return (
    <div className="flex gap-4 rounded-xl border border-dashed border-slate-300 bg-white/60 p-5 text-sm" data-testid="coming-soon">
      <span
        aria-hidden
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-300 bg-white font-mono text-sm text-slate-600"
      >
        {topic}
      </span>
      <div className="space-y-1">
        <p className="font-medium">
          {feature} comes with topic {topic}: {topicName}
        </p>
        <p className="text-slate-600">{does}</p>
      </div>
    </div>
  );
}
