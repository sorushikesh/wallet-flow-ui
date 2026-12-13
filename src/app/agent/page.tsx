"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ComingSoon } from "@/components/coming-soon";
import { ErrorBox } from "@/components/error-box";
import { RunStatusBadge } from "@/components/run-status-badge";
import { PageHeader } from "@/components/page-header";
import { Loading } from "@/components/loading";
import { createRun, listRuns, notBuilt, type AgentRun } from "@/lib/ai-api";
import { formatTime } from "@/lib/format";

export default function AgentPage() {
  const router = useRouter();
  const [runs, setRuns] = useState<AgentRun[] | null>(null);
  const [instruction, setInstruction] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [startError, setStartError] = useState<unknown>(null);

  useEffect(() => {
    let active = true;
    listRuns()
      .then((list) => {
        if (active) setRuns(list);
      })
      .catch((err) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, []);

  async function start() {
    if (!instruction.trim()) return;
    setBusy(true);
    setStartError(null);
    try {
      const run = await createRun(instruction);
      router.push(`/agent/${encodeURIComponent(run.id)}`);
    } catch (err) {
      setStartError(err);
      setBusy(false);
    }
  }

  if (notBuilt(error) || notBuilt(startError)) {
    return (
      <div className="max-w-3xl space-y-6">
        <Heading />
        <ComingSoon
          feature="The agent"
          topic={8}
          topicName="AI Agents with LangGraph"
          does="Give it an instruction with a condition; it prepares the transfer, checks it, and waits for your approval."
        />
      </div>
    );
  }

  const waiting = runs?.filter((r) => r.status === "waiting_approval") ?? [];
  const others = runs?.filter((r) => r.status !== "waiting_approval") ?? [];

  return (
    <div className="max-w-3xl space-y-8">
      <Heading />

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          start();
        }}
      >
        <input
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="Send 0.2 ETH to Ravi if the fee is under $5"
          className="input flex-1"
          data-testid="agent-instruction"
        />
        <button
          type="submit"
          disabled={busy || !instruction.trim()}
          className="btn btn-primary"
          data-testid="agent-start"
        >
          {busy ? "Starting…" : "Start run"}
        </button>
      </form>

      {startError ? <ErrorBox error={startError} /> : null}
      {error ? <ErrorBox error={error} /> : null}
      {runs === null && !error && <Loading />}

      {runs && (
        <>
          <section className="space-y-3">
            <h2 className="font-semibold">Waiting for your approval</h2>
            <RunList runs={waiting} empty="Nothing is waiting for you." testId="agent-waiting" />
          </section>
          <section className="space-y-3">
            <h2 className="font-semibold">All runs</h2>
            <RunList runs={others} empty="No other runs yet." testId="agent-runs" />
          </section>
        </>
      )}
    </div>
  );
}

function Heading() {
  return (
    <PageHeader title="Agent">
      The agent prepares and checks a transfer from your instruction. It never sends until you approve.
    </PageHeader>
  );
}

function RunList({ runs, empty, testId }: { runs: AgentRun[]; empty: string; testId: string }) {
  if (runs.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">{empty}</div>
    );
  }
  return (
    <ul className="divide-y divide-slate-100 overflow-hidden card" data-testid={testId}>
      {runs.map((run) => (
        <li key={run.id}>
          <Link href={`/agent/${encodeURIComponent(run.id)}`} className="flex items-center gap-4 px-4 py-3 text-sm hover:bg-slate-50">
            <RunStatusBadge status={run.status} />
            <span className="flex-1 font-medium">{run.instruction}</span>
            <span className="text-xs text-slate-500">{formatTime(run.created_at)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
