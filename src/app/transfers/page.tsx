"use client";

import { useEffect, useState } from "react";

import { AiMeta } from "@/components/ai-meta";
import { ComingSoon } from "@/components/coming-soon";
import { ErrorBox } from "@/components/error-box";
import { TransferTable } from "@/components/transfer-table";
import { PageHeader } from "@/components/page-header";
import { Loading } from "@/components/loading";
import { askQuestion, notBuilt, type QuestionResponse } from "@/lib/ai-api";
import { listTransfers, type Transfer } from "@/lib/api";

export default function TransfersPage() {
  const [transfers, setTransfers] = useState<Transfer[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    let active = true;
    listTransfers()
      .then((list) => {
        if (active) setTransfers(list);
      })
      .catch((err) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="History">Every transfer from this wallet, newest first.</PageHeader>
      <AskTransfers />
      {error ? <ErrorBox error={error} /> : null}
      {transfers === null && !error && <Loading />}
      {transfers && <TransferTable transfers={transfers} />}
    </div>
  );
}

// FR-20: ask a question in plain words; the backend answers from your transfers with a read-only query.
function AskTransfers() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<QuestionResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  async function ask() {
    if (!question.trim()) return;
    setBusy(true);
    setError(null);
    setAnswer(null);
    try {
      setAnswer(await askQuestion({ question }));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  const columns = answer?.rows?.length ? Object.keys(answer.rows[0]) : [];

  return (
    <section className="space-y-3 card p-5 text-sm">
      <h2 className="font-semibold">Ask about your transfers</h2>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about your transfers, for example: how much did I pay in fees each month?"
          className="input flex-1"
          data-testid="questions-input"
        />
        <button
          type="submit"
          disabled={busy || !question.trim()}
          className="btn btn-secondary"
          data-testid="questions-submit"
        >
          {busy ? "Asking…" : "Ask"}
        </button>
      </form>

      {notBuilt(error) ? (
        <ComingSoon
          feature="Asking about your transfers"
          topic={6}
          topicName="Data Agents"
          does="Answers questions about your history, such as fees per month, with the query it ran."
        />
      ) : error ? (
        <ErrorBox error={error} />
      ) : null}

      {answer && (
        <div className="space-y-3" data-testid="questions-answer">
          <p className="whitespace-pre-wrap">{answer.answer}</p>
          {answer.rows && columns.length > 0 && (
            <div className="overflow-x-auto rounded-md border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-medium text-slate-500">
                  <tr>
                    {columns.map((column) => (
                      <th key={column} className="px-3 py-2">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {answer.rows.map((row, i) => (
                    <tr key={i}>
                      {columns.map((column) => (
                        <td key={column} className="px-3 py-2 tabular-nums">
                          {row[column]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {answer.query && (
            <details className="text-slate-600">
              <summary className="cursor-pointer">How this was answered</summary>
              <pre className="mt-2 overflow-x-auto rounded-md bg-slate-50 p-3 font-mono text-xs whitespace-pre-wrap">{answer.query}</pre>
            </details>
          )}
          <AiMeta meta={answer.meta} />
        </div>
      )}
    </section>
  );
}
