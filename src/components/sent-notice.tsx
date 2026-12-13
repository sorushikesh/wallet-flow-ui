import Link from "next/link";

import type { Transfer } from "@/lib/api";
import { shortAddress } from "@/lib/format";

export function SentNotice({ transfer }: { transfer: Transfer }) {
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
      <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full bg-green-600 text-xs text-white">
        ✓
      </span>
      <span>
        Sent {transfer.amount} {transfer.currency} to {transfer.contact ?? shortAddress(transfer.to_address)}.
      </span>
      <Link href="/transfers" className="font-medium underline underline-offset-2">
        See history
      </Link>
    </div>
  );
}
