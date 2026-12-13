import { Address } from "@/components/address";
import type { Quote } from "@/lib/api";
import { formatUsd } from "@/lib/format";

// A warning with severity "block" means the transfer must not be sent as it is. The backend may not send warnings yet.
export const isBlocked = (quote: Quote) => (quote.warnings ?? []).some((w) => w.severity === "block");

// What a transfer will do, before it is sent: the amount first, then who gets it, the fee and the balances after.
export function QuoteCard({ quote, title = "Before you send" }: { quote: Quote; title?: string }) {
  const warnings = quote.warnings ?? [];
  const blocked = isBlocked(quote) || !quote.enough_funds;
  return (
    <section className={`card overflow-hidden text-sm ${blocked ? "border-red-200" : ""}`} data-testid="quote-card">
      <div className="space-y-3 p-5">
        <h2 className="font-semibold">{title}</h2>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">
          {quote.amount} <span className="text-slate-500">{quote.currency}</span>
          <span className="ml-2 text-base font-normal text-slate-500">{formatUsd(quote.usd_amount)}</span>
        </p>
        <div>
          <p>
            to{" "}
            {quote.contact ? (
              <span className="font-medium">{quote.contact}</span>
            ) : (
              <span className="font-medium text-amber-700">an address that is not one of your contacts</span>
            )}
          </p>
          <Address value={quote.to_address} className="mt-1 block text-xs text-slate-700" />
        </div>
      </div>

      <dl className="grid grid-cols-[8rem_1fr] gap-y-2 border-t border-slate-100 bg-slate-50 px-5 py-4">
        <dt className="text-slate-500">Fee</dt>
        <dd className="tabular-nums">
          {quote.fee} {quote.fee_currency} <span className="text-slate-500">({formatUsd(quote.usd_fee)})</span>
        </dd>
        <dt className="text-slate-500">Balance after</dt>
        <dd className="space-y-0.5 tabular-nums">
          {Object.entries(quote.balances_after).map(([coin, amount]) => (
            <div key={coin} className={amount.startsWith("-") ? "font-medium text-red-700" : ""}>
              {amount} {coin}
            </div>
          ))}
        </dd>
      </dl>

      {(warnings.length > 0 || !quote.enough_funds) && (
        <ul className="space-y-2 border-t border-slate-100 px-5 py-4" data-testid="quote-warnings">
          {warnings.map((w) => (
            <li
              key={w.code + w.message}
              className={`flex gap-2 rounded-md px-3 py-2 ${w.severity === "block" ? "bg-red-50 text-red-800" : "bg-amber-50 text-amber-800"}`}
            >
              <span aria-hidden>{w.severity === "block" ? "⛔" : "⚠"}</span>
              <span>
                <span className="sr-only">{w.severity === "block" ? "Blocked: " : "Warning: "}</span>
                {w.message}
              </span>
            </li>
          ))}
          {!quote.enough_funds && (
            <li className="flex gap-2 rounded-md bg-red-50 px-3 py-2 font-medium text-red-800">
              <span aria-hidden>⛔</span>
              Not enough funds for this transfer and its fee.
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
