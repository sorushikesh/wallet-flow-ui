import type { Transfer } from "@/lib/api";
import { formatTime, formatUsd, shortAddress } from "@/lib/format";

export function TransferTable({ transfers }: { transfers: Transfer[] }) {
  if (transfers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
        No transfers yet.
      </div>
    );
  }
  return (
    <div className="overflow-hidden card">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs font-medium text-slate-500">
          <tr>
            <th className="px-4 py-3">When</th>
            <th className="px-4 py-3">To</th>
            <th className="px-4 py-3 text-right">Amount</th>
            <th className="px-4 py-3 text-right">USD</th>
            <th className="px-4 py-3 text-right">Fee</th>
            <th className="px-4 py-3">Note</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {transfers.map((t) => (
            <tr key={t.id}>
              <td className="px-4 py-3 text-slate-600">{formatTime(t.created_at)}</td>
              <td className="px-4 py-3">
                <div className="font-medium">{t.contact ?? "Unknown address"}</div>
                <div className="font-mono text-xs text-slate-500">{shortAddress(t.to_address)}</div>
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {t.amount} {t.currency}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-slate-600">{formatUsd(t.usd_amount)}</td>
              <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                {t.fee} {t.fee_currency}
              </td>
              <td className="px-4 py-3 text-slate-600">{t.note || "–"}</td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">{t.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
