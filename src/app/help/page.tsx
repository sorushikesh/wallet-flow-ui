"use client";

import { useState } from "react";

import { AiMeta } from "@/components/ai-meta";
import { ComingSoon } from "@/components/coming-soon";
import { ErrorBox } from "@/components/error-box";
import { PageHeader } from "@/components/page-header";
import { askHelp, notBuilt, type HelpResponse } from "@/lib/ai-api";

const EXAMPLES = ["Why is the fee charged in BTC?", "What does a valid ETH address look like?", "How long does a transfer take?"];

export default function HelpPage() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<HelpResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  async function ask() {
    if (!question.trim()) return;
    setBusy(true);
    setError(null);
    setAnswer(null);
    try {
      setAnswer(await askHelp({ question }));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Help">Ask how the wallet works. Answers come from the help pages and say which ones.</PageHeader>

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
          placeholder="Ask a question"
          className="input flex-1"
          data-testid="help-input"
        />
        <button
          type="submit"
          disabled={busy || !question.trim()}
          className="btn btn-primary"
          data-testid="help-submit"
        >
          {busy ? "Looking…" : "Ask"}
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            onClick={() => setQuestion(example)}
            className="chip"
            data-testid="help-example"
          >
            {example}
          </button>
        ))}
      </div>

      {notBuilt(error) ? (
        <ComingSoon
          feature="Help with sources"
          topic={5}
          topicName="Retrieval-Augmented Generation"
          does="Answers questions from the help pages and shows the pages it used."
        />
      ) : error ? (
        <ErrorBox error={error} />
      ) : null}

      {answer && (
        <section className="space-y-4 card p-5 text-sm" data-testid="help-answer">
          <p className="whitespace-pre-wrap">{answer.answer}</p>
          {answer.citations.length > 0 && (
            <div>
              <h2 className="mb-2 font-semibold">Sources</h2>
              <ul className="space-y-3">
                {answer.citations.map((c) => (
                  <li key={c.path + c.excerpt}>
                    <p className="font-medium">{c.title}</p>
                    <p className="text-slate-500">{c.excerpt}</p>
                    <p className="font-mono text-xs text-slate-500">{c.path}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <AiMeta meta={answer.meta} />
        </section>
      )}
    </div>
  );
}
