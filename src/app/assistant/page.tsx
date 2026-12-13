"use client";

import Link from "next/link";
import { useState } from "react";

import { AiMeta } from "@/components/ai-meta";
import { ComingSoon } from "@/components/coming-soon";
import { ConfirmButton } from "@/components/confirm-button";
import { ErrorBox } from "@/components/error-box";
import { isBlocked, QuoteCard } from "@/components/quote-card";
import { SentNotice } from "@/components/sent-notice";
import { PageHeader } from "@/components/page-header";
import { Loading } from "@/components/loading";
import { chat, notBuilt, sendDraft, type ChatMessage, type ChatResponse } from "@/lib/ai-api";
import type { Transfer, TransferRequest } from "@/lib/api";
import { shortAddress } from "@/lib/format";

// A message in the thread; assistant messages keep the whole answer for the draft and the model line.
type Entry = ChatMessage & { answer?: ChatResponse };

const STARTERS = ["What's my balance in USD?", "Send 0.2 ETH to Ravi for dinner", "How much did I pay in fees this month?"];

export default function AssistantPage() {
  const [thread, setThread] = useState<Entry[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  async function submit() {
    const content = text.trim();
    if (!content || busy) return;
    const next: Entry[] = [...thread, { role: "user", content }];
    setThread(next);
    setText("");
    setBusy(true);
    setError(null);
    try {
      const answer = await chat({ messages: next.map(({ role, content }) => ({ role, content })) });
      setThread([...next, { role: "assistant", content: answer.reply, answer }]);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Assistant">Ask about your wallet, or ask it to draft a transfer. Nothing is sent until you confirm.</PageHeader>

      {thread.length > 0 && (
        <div className="space-y-4" data-testid="assistant-thread">
          {thread.map((entry, i) =>
            entry.role === "user" ? (
              <div key={i} className="flex justify-end">
                <p className="max-w-[80%] rounded-2xl rounded-br-md bg-slate-800 px-4 py-2.5 text-sm whitespace-pre-wrap text-white">{entry.content}</p>
              </div>
            ) : (
              <div key={i} className="max-w-[90%] space-y-2">
                <p className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-2.5 text-sm whitespace-pre-wrap">{entry.content}</p>
                {entry.answer?.draft && <DraftCard draft={entry.answer.draft} answer={entry.answer} />}
                {entry.answer && <AiMeta meta={entry.answer.meta} />}
              </div>
            ),
          )}
          {busy && <Loading label="Thinking" />}
        </div>
      )}

      {notBuilt(error) ? (
        <ComingSoon
          feature="The assistant"
          topic={2}
          topicName="Calling LLMs and Prompt Engineering"
          does="Chat about your wallet, and get transfers drafted for you to check and send."
        />
      ) : error ? (
        <ErrorBox error={error} />
      ) : null}

      {thread.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {STARTERS.map((starter) => (
            <button
              key={starter}
              onClick={() => setText(starter)}
              className="chip"
              data-testid="assistant-starter"
            >
              {starter}
            </button>
          ))}
        </div>
      )}

      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          rows={2}
          placeholder="Ask something… (Enter to send, Shift+Enter for a new line)"
          className="input flex-1 resize-y"
          data-testid="assistant-input"
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="btn btn-primary"
          data-testid="assistant-submit"
        >
          Ask
        </button>
      </form>
    </div>
  );
}

// A transfer the assistant drafted. It is sent only after the person clicks Approve and send, then Confirm.
function DraftCard({ draft, answer }: { draft: TransferRequest; answer: ChatResponse }) {
  const [sent, setSent] = useState<Transfer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const quote = answer.quote;
  const blocked = quote ? !quote.enough_funds || isBlocked(quote) : false;
  const who = quote?.contact ?? shortAddress(draft.to_address);
  const editHref = `/send?${new URLSearchParams({
    to: draft.to_address,
    amount: draft.amount,
    currency: draft.currency,
    note: draft.note ?? "",
  })}`;

  async function send() {
    setBusy(true);
    setError(null);
    try {
      setSent(await sendDraft(draft));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  if (sent) return <SentNotice transfer={sent} />;

  return (
    <div className="space-y-3" data-testid="assistant-draft">
      {quote ? (
        <QuoteCard quote={quote} title="Draft transfer" />
      ) : (
        <p className="card p-4 text-sm">
          Draft: {draft.amount} {draft.currency} to <span className="font-mono">{shortAddress(draft.to_address)}</span>
        </p>
      )}
      {error ? <ErrorBox error={error} /> : null}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={editHref}
          className="btn btn-secondary"
          data-testid="draft-edit"
        >
          Edit in Send
        </Link>
        <ConfirmButton
          label={busy ? "Sending…" : "Approve and send"}
          question={`Send ${draft.amount} ${draft.currency} to ${who}?`}
          onConfirm={send}
          disabled={busy || blocked}
          testId="draft-approve"
        />
      </div>
    </div>
  );
}
