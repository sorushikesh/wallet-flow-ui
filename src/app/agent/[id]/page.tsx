import Link from "next/link";
import { Suspense } from "react";

import { Loading } from "@/components/loading";

import { RunDetail } from "./run-detail";

// The run id is only known at request time, so it is read inside <Suspense> (Cache Components).
export default function AgentRunPage({ params }: PageProps<"/agent/[id]">) {
  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/agent" className="text-sm text-blue-700 hover:underline">
        ← All runs
      </Link>
      <Suspense fallback={<Loading />}>
        {params.then(({ id }) => (
          <RunDetail id={id} />
        ))}
      </Suspense>
    </div>
  );
}
