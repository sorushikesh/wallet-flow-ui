"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { AiMeta } from "@/components/ai-meta";
import { ComingSoon } from "@/components/coming-soon";
import { ErrorBox } from "@/components/error-box";
import { isBlocked, QuoteCard } from "@/components/quote-card";
import { PageHeader } from "@/components/page-header";
import { Loading } from "@/components/loading";
import { notBuilt, readAddress, type ReadAddressResponse } from "@/lib/ai-api";
import {
  listContacts,
  quoteTransfer,
  sendTransfer,
  type Contact,
  type Quote,
  type Transfer,
  type TransferRequest,
} from "@/lib/api";
import { shortAddress } from "@/lib/format";

const COINS = ["ETH", "BTC"];
const EMPTY: TransferRequest = { to_address: "", amount: "", currency: "ETH", note: "" };
const inputClass =
  "input mt-1 w-full";

const READ_NOTES: Record<ReadAddressResponse["method"], string> = {
  qr: "Read from the QR code.",
  vision: "Read by an AI model from the image. Check every character before you send.",
  none: "No address found in this image.",
};

// The form reads the query string (?to=&amount=&currency=&note=), so it sits inside <Suspense>.
export default function SendPage() {
  return (
    <Suspense fallback={<Loading />}>
      <SendForm />
    </Suspense>
  );
}

function SendForm() {
  const params = useSearchParams();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [form, setForm] = useState<TransferRequest>(() => ({
    to_address: params.get("to") ?? EMPTY.to_address,
    amount: params.get("amount") ?? EMPTY.amount,
    currency: params.get("currency") ?? EMPTY.currency,
    note: params.get("note") ?? EMPTY.note,
  }));
  const [quote, setQuote] = useState<Quote | null>(null);
  const [sent, setSent] = useState<Transfer | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [read, setRead] = useState<ReadAddressResponse | null>(null);
  const [readError, setReadError] = useState<unknown>(null);
  const [reading, setReading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listContacts().then(setContacts).catch(setError);
  }, []);

  function update(changes: Partial<TransferRequest>) {
    setForm({ ...form, ...changes });
    setQuote(null);
    setSent(null);
  }

  function pickContact(name: string) {
    const contact = contacts.find((c) => c.name === name);
    if (contact) update({ to_address: contact.address, currency: contact.currency });
  }

  async function run(action: "quote" | "send") {
    setBusy(true);
    setError(null);
    try {
      if (action === "quote") {
        setQuote(await quoteTransfer(form));
      } else {
        setSent(await sendTransfer(form));
        setForm(EMPTY);
        setQuote(null);
      }
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  async function readImage(file: File | undefined) {
    if (!file) return;
    setReading(true);
    setReadError(null);
    setRead(null);
    try {
      const result = await readAddress(file);
      if (result.address) update({ to_address: result.address, ...(result.currency ? { currency: result.currency } : {}) });
      setRead(result);
    } catch (err) {
      setReadError(err);
    } finally {
      setReading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  const selected = contacts.find((c) => c.address === form.to_address)?.name ?? "";

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Send">Check the fee first, then send. Made-up addresses only.</PageHeader>

      <section className="space-y-4 card p-5">
        <label className="block text-sm">
          <span className="text-slate-600">Contact</span>
          <select className={inputClass} value={selected} onChange={(e) => pickContact(e.target.value)} data-testid="send-contact">
            <option value="">Choose a contact, or type an address below</option>
            {contacts.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} · {c.currency} · {shortAddress(c.address)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-slate-600">To address</span>
          <input
            className={`${inputClass} font-mono`}
            value={form.to_address}
            onChange={(e) => {
              update({ to_address: e.target.value });
              setRead(null);
            }}
            placeholder="0x… or bc1…"
            data-testid="send-to-address"
          />
        </label>
        {read && (
          <div className="space-y-1 text-sm" data-testid="send-read-result">
            <p className={read.method === "vision" ? "text-amber-700" : "text-slate-600"}>
              {READ_NOTES[read.method]}
              {read.contact && <span className="font-medium text-slate-900"> Contact: {read.contact}.</span>}
            </p>
            <AiMeta meta={read.meta} />
          </div>
        )}
        <div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => readImage(e.target.files?.[0])}
            data-testid="send-read-file"
          />
          <button
            onClick={() => fileInput.current?.click()}
            disabled={reading}
            className="btn-sm btn-secondary"
            data-testid="send-read-address"
          >
            {reading ? "Reading…" : "Read from QR or screenshot"}
          </button>
        </div>
        {notBuilt(readError) ? (
          <ComingSoon
            feature="Reading an address from an image"
            topic={4}
            topicName="Multimodal AI"
            does="Upload a QR code or a screenshot and the address is read and filled in for you."
          />
        ) : readError ? (
          <ErrorBox error={readError} />
        ) : null}
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm">
            <span className="text-slate-600">Coin</span>
            <select
              className={inputClass}
              value={form.currency}
              onChange={(e) => update({ currency: e.target.value })}
              data-testid="send-currency"
            >
              {COINS.map((coin) => (
                <option key={coin}>{coin}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">Amount</span>
            <input className={inputClass} value={form.amount} onChange={(e) => update({ amount: e.target.value })} placeholder="0.2" data-testid="send-amount" />
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">Note</span>
            <input className={inputClass} value={form.note} onChange={(e) => update({ note: e.target.value })} placeholder="Dinner" data-testid="send-note" />
          </label>
        </div>
      </section>

      {error ? <ErrorBox error={error} /> : null}

      {quote && <QuoteCard quote={quote} />}

      <div className="flex gap-2">
        <button
          onClick={() => run("quote")}
          disabled={busy}
          data-testid="send-check-fee"
          className="btn btn-secondary"
        >
          Check fee
        </button>
        <button
          onClick={() => run("send")}
          disabled={busy || !quote?.enough_funds || isBlocked(quote)}
          data-testid="send-submit"
          title={quote ? undefined : "Check the fee first"}
          className="btn btn-primary"
        >
          {busy ? "Working…" : "Send"}
        </button>
      </div>

      {sent && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          Sent {sent.amount} {sent.currency} to {sent.contact ?? shortAddress(sent.to_address)}.{" "}
          <Link href="/transfers" className="font-medium underline">
            See history
          </Link>
        </div>
      )}
    </div>
  );
}
