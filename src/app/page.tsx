"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ErrorBox } from "@/components/error-box";
import { TransferTable } from "@/components/transfer-table";
import { getWallet, listTransfers, type Transfer, type Wallet } from "@/lib/api";
import { formatUsd } from "@/lib/format";

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [recent, setRecent] = useState<Transfer[]>([]);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getWallet(), listTransfers(5)])
      .then(([w, t]) => {
        if (!active) return;
        setWallet(w);
        setRecent(t);
      })
      .catch((err) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm text-slate-600">Total value</p>
          <p className="text-5xl font-semibold tracking-tight tabular-nums">{wallet ? formatUsd(wallet.total_usd) : "…"}</p>
        </div>
        <Link href="/send" data-testid="wallet-send" className="btn btn-primary">
          Send
        </Link>
      </div>

      {error ? <ErrorBox error={error} /> : null}

      {wallet && (
        <section className="grid gap-4 sm:grid-cols-2">
          {wallet.balances.map((balance) => (
            <div key={balance.currency} className="card p-5">
              <p className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-slate-100 font-mono text-xs text-slate-700">
                  {balance.currency === "BTC" ? "₿" : balance.currency === "ETH" ? "Ξ" : balance.currency[0]}
                </span>
                {balance.currency}
              </p>
              <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums">{balance.amount}</p>
              <p className="text-sm text-slate-600">
                {formatUsd(balance.usd_value)}
                {wallet.rates[balance.currency] && (
                  <span className="text-slate-400"> · 1 {balance.currency} = {formatUsd(wallet.rates[balance.currency])}</span>
                )}
              </p>
            </div>
          ))}
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Recent transfers</h2>
          <Link href="/transfers" className="text-sm text-blue-700 hover:underline">
            All history
          </Link>
        </div>
        {wallet && <TransferTable transfers={recent} />}
      </section>
    </div>
  );
}
