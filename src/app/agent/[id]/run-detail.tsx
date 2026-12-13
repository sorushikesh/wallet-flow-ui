"use client";

import { useEffect, useState } from "react";

import { AiMeta } from "@/components/ai-meta";
import { ComingSoon } from "@/components/coming-soon";
import { ConfirmButton } from "@/components/confirm-button";
import { ErrorBox } from "@/components/error-box";
import { QuoteCard } from "@/components/quote-card";
import { RunStatusBadge } from "@/components/run-status-badge";
import { RunSteps } from "@/components/run-steps";
import { SentNotice } from "@/components/sent-notice";
import { Loading } from "@/components/loading";
import { approveRun, getRun, notBuilt, rejectRun, type AgentRun, type RiskReview } from "@/lib/ai-api";
import { formatTime, shortAddress } from "@/lib/format";

export function RunDetail({ id }: { id: string }) {
  const [run, setRun] = useState<AgentRun | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");

  useEffect(() => {
    let active = true;
    getRun(id)
      .then((r) => {
        if (active) setRun(r);
      })
      .catch((err) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, [id]);

  // While the run is working, fetch it again every 2 seconds; stop once its status changes.
  const status = run?.status;
  useEffect(() => {
    if (status !== "running") return;
    let active = true;
    const timer = setInterval(() => {
      getRun(id)
        .then((r) => {
          if (active) setRun(r);
        })
        .catch((err) => {
          if (active) setError(err);
        });
    }, 2000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [id, status]);

  async function act(action: () => Promise<AgentRun>) {
    setBusy(true);
    setError(null);
    try {
      setRun(await action());
      setRejecting(false);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  if (notBuilt(error) && !run) {
    return (
      <ComingSoon
        feature="The agent"
        topic={8}
        topicName="AI Agents with LangGraph"
        does="Give it an instruction with a condition; it prepares the transfer, checks it, and waits for your approval."
      />
    );
  }
  if (!run) return error ? <ErrorBox error={error} /> : <Loading />;

  const draft = run.draft;
  const who = run.quote?.contact ?? (draft ? shortAddress(draft.to_address) : "");

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-semibold">{run.instruction}</h1>
          <RunStatusBadge status={run.status} />
        </div>
        <p className="text-sm text-slate-500">Started {formatTime(run.created_at)}</p>
      </div>

      <section className="card p-5">
        <h2 className="mb-4 font-semibold">Steps</h2>
        <RunSteps steps={run.steps} />
        {run.status === "running" && <div className="mt-4"><Loading label="Working" /></div>}
      </section>

      {run.condition && (
        <section className="card p-5 text-sm">
          <h2 className="mb-2 font-semibold">Condition</h2>
          <p>
            {run.condition.text}
            {run.condition.met === true && <span className="ml-2 font-medium text-green-700">met</span>}
            {run.condition.met === false && <span className="ml-2 font-medium text-red-700">not met</span>}
            {run.condition.met === null && <span className="ml-2 text-slate-500">not checked yet</span>}
          </p>
        </section>
      )}

      {run.quote && <QuoteCard quote={run.quote} />}

      {run.risk_review && <RiskBox review={run.risk_review} />}

      {error ? <ErrorBox error={error} /> : null}

      {run.status === "waiting_approval" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <ConfirmButton
              label={busy ? "Working…" : "Approve"}
              question={draft ? `Send ${draft.amount} ${draft.currency} to ${who}?` : "Approve this run?"}
              onConfirm={() => act(() => approveRun(run.id))}
              disabled={busy || run.risk_review?.verdict === "block"}
              testId="agent-approve"
            />
            {!rejecting && (
              <button
                onClick={() => setRejecting(true)}
                disabled={busy}
                className="btn btn-secondary"
                data-testid="agent-reject"
              >
                Reject
              </button>
            )}
          </div>
          {rejecting && (
            <div className="space-y-2 card p-4 text-sm">
              <label className="block">
                <span className="text-slate-600">Reason (optional)</span>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={2}
                  className="input mt-1 w-full"
                  data-testid="agent-reject-reason"
                />
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => act(() => rejectRun(run.id, reason.trim() || undefined))}
                  disabled={busy}
                  className="btn-sm btn-dark"
                  data-testid="agent-reject-confirm"
                >
                  Reject run
                </button>
                <button
                  onClick={() => setRejecting(false)}
                  className="btn-sm btn-secondary"
                  data-testid="agent-reject-cancel"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {run.transfer && <SentNotice transfer={run.transfer} />}

      <AiMeta meta={run.meta} />
    </div>
  );
}

function RiskBox({ review }: { review: RiskReview }) {
  if (review.verdict === "ok") {
    return (
      <section className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800" data-testid="risk-review">
        Risk agent: no concerns
      </section>
    );
  }
  const block = review.verdict === "block";
  return (
    <section
      className={`rounded-xl border p-4 text-sm ${block ? "border-red-200 bg-red-50 text-red-800" : "border-amber-200 bg-amber-50 text-amber-800"}`}
      data-testid="risk-review"
    >
      <p className="font-medium">{block ? "⛔ Risk agent: blocked. This run can't be approved." : "⚠ Risk agent: check before you approve"}</p>
      {review.reasons.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {review.reasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
