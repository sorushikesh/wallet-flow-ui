// Canned answers for NEXT_PUBLIC_AI_MOCKS=true, built from the backend's seed contacts.
// Nothing here comes from a model, and nothing here sends a transfer.

import type { Quote, Transfer, TransferRequest } from "@/lib/api";
import type {
  AgentRun,
  AiMeta,
  ChatRequest,
  ChatResponse,
  HelpResponse,
  QuestionResponse,
  ReadAddressResponse,
  RunStatus,
  RunStep,
} from "@/lib/ai-api";

const meta: AiMeta = { model: "mock-model", trace_url: null };

const RAVI = "0xa4c123b1612dd272d1371c17149d439536b3216f";
const CAFE_LOOKALIKE = "0xdaeeb975729fae923d5a4fd12aabfe228f219e9d"; // Corner Cafe's address ends in …9e9c

const raviDraft: TransferRequest = { to_address: RAVI, amount: "0.2", currency: "ETH", note: "Dinner" };
const raviQuote: Quote = {
  to_address: RAVI,
  contact: "Ravi",
  amount: "0.2",
  currency: "ETH",
  fee: "0.0005",
  fee_currency: "BTC",
  usd_amount: "640.00",
  usd_fee: "3.20",
  balances_after: { ETH: "19.8", BTC: "100.2495" },
  enough_funds: true,
  warnings: [],
};

const cafeDraft: TransferRequest = { to_address: CAFE_LOOKALIKE, amount: "0.01", currency: "ETH", note: "Coffee" };
const cafeQuote: Quote = {
  to_address: CAFE_LOOKALIKE,
  contact: null,
  amount: "0.01",
  currency: "ETH",
  fee: "0.0005",
  fee_currency: "BTC",
  usd_amount: "32.00",
  usd_fee: "3.20",
  balances_after: { ETH: "19.99", BTC: "100.2495" },
  enough_funds: true,
  warnings: [
    {
      code: "LOOKALIKE_CONTACT",
      message: "This address looks like Corner Cafe's, but the last character is different.",
      severity: "block",
    },
  ],
};

export function chat(request: ChatRequest): ChatResponse {
  const text = request.messages.at(-1)?.content.toLowerCase() ?? "";
  if (text.includes("cafe")) {
    return {
      reply: "Here is a draft of 0.01 ETH to Corner Cafe. Check the warning before you send.",
      draft: cafeDraft,
      quote: cafeQuote,
      meta,
    };
  }
  if (text.includes("send")) {
    return { reply: "Here is a draft of 0.2 ETH to Ravi for dinner.", draft: raviDraft, quote: raviQuote, meta };
  }
  return {
    reply: "You hold 20 ETH and 100.25 BTC. Ask me to send something and I'll draft it for you to check.",
    draft: null,
    quote: null,
    meta,
  };
}

export const readAddress = (): ReadAddressResponse => ({
  address: RAVI,
  currency: "ETH",
  method: "qr",
  contact: "Ravi",
  meta,
});

export const help = (): HelpResponse => ({
  answer:
    "Every transfer pays its network fee in BTC, whatever coin you send, so you need a little BTC even to send ETH. " +
    "An ETH address is 0x followed by 40 hexadecimal characters.",
  citations: [
    {
      title: "Fees",
      path: "docs/help/fees.md",
      excerpt: "The network fee is always charged in BTC and shown before you send.",
    },
    {
      title: "Addresses",
      path: "docs/help/addresses.md",
      excerpt: "ETH addresses start with 0x and have 40 hex characters; BTC addresses start with bc1.",
    },
  ],
  meta,
});

export const question = (): QuestionResponse => ({
  answer: "You paid 0.0015 BTC in fees over the last three months, most of it in December.",
  rows: [
    { month: "2026-10", coin: "BTC", fees_paid: "0.0002" },
    { month: "2026-11", coin: "BTC", fees_paid: "0.0003" },
    { month: "2026-12", coin: "BTC", fees_paid: "0.0010" },
  ],
  query: "SELECT month, fee_currency AS coin, SUM(fee) AS fees_paid FROM transfers GROUP BY month, coin",
  meta,
});

export const transfer = (draft: TransferRequest): Transfer => ({
  id: "mock-transfer",
  to_address: draft.to_address,
  contact: draft.to_address === RAVI ? "Ravi" : null,
  amount: draft.amount,
  currency: draft.currency,
  fee: "0.0005",
  fee_currency: "BTC",
  usd_amount: "640.00",
  note: draft.note ?? "",
  status: "mock",
  provider_id: "mock",
  created_at: new Date().toISOString(),
});

// Agent runs live in memory until the page reloads.

const step = (name: string, detail: string, status: RunStep["status"] = "done"): RunStep => ({
  name,
  status,
  detail,
  at: new Date().toISOString(),
});

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

const runs: AgentRun[] = [
  {
    id: "run-2",
    instruction: "Pay Corner Cafe 0.01 ETH for coffee",
    status: "waiting_approval",
    steps: [
      step("Find contact", "No contact has this address; closest is Corner Cafe."),
      step("Get quote", "Fee 0.0005 BTC ($3.20)."),
      step("Check condition", "No condition in the instruction.", "skipped"),
      step("Risk review", "Blocked: look-alike address."),
      step("Wait for approval", "Waiting for your approval."),
    ],
    condition: null,
    draft: cafeDraft,
    quote: cafeQuote,
    risk_review: {
      verdict: "block",
      reasons: ["The address differs from Corner Cafe's saved address by one character."],
    },
    transfer: null,
    created_at: hoursAgo(1),
    meta,
  },
  {
    id: "run-1",
    instruction: "Send 1 BTC to Meera",
    status: "rejected",
    steps: [
      step("Find contact", "Meera · BTC."),
      step("Get quote", "Fee 0.0005 BTC."),
      step("Check condition", "No condition in the instruction.", "skipped"),
      step("Risk review", "Large amount."),
      step("Wait for approval", "Rejected: changed my mind."),
    ],
    condition: null,
    draft: { to_address: "bc1qkpak28lrdjg0eel92ue3gm36kcwf9tfwwqltsj", amount: "1", currency: "BTC" },
    quote: null,
    risk_review: { verdict: "warn", reasons: ["This is a large amount compared with your usual transfers."] },
    transfer: null,
    created_at: hoursAgo(26),
    meta,
  },
];
const fetches: Record<string, number> = {};

function find(id: string): AgentRun {
  const run = runs.find((r) => r.id === id);
  if (!run) throw new Error(`No mock run ${id}`);
  return run;
}

export function createRun(instruction: string): AgentRun {
  const run: AgentRun = {
    id: `run-${runs.length + 1}`,
    instruction,
    status: "running",
    steps: [step("Find contact", "Ravi · ETH.")],
    condition: { text: "Fee is under $5", met: null },
    draft: raviDraft,
    quote: null,
    risk_review: null,
    transfer: null,
    created_at: new Date().toISOString(),
    meta,
  };
  runs.unshift(run);
  return run;
}

export function listRuns(status?: RunStatus): { runs: AgentRun[] } {
  return { runs: runs.filter((r) => !status || r.status === status) };
}

// A new run is "running" on its first fetch and waits for approval from the second one.
// The second fetch must come a second after creation, so React's double effects in dev don't count twice.
export function getRun(id: string): AgentRun {
  const run = find(id);
  fetches[id] = (fetches[id] ?? 0) + 1;
  if (run.status === "running" && fetches[id] >= 2 && Date.now() - Date.parse(run.created_at) > 1000) {
    Object.assign(run, {
      status: "waiting_approval",
      steps: [
        ...run.steps,
        step("Get quote", "Fee 0.0005 BTC ($3.20)."),
        step("Check condition", "Fee $3.20 is under $5."),
        step("Risk review", "No concerns."),
        step("Wait for approval", "Waiting for your approval."),
      ],
      condition: { text: "Fee is under $5", met: true },
      quote: raviQuote,
      risk_review: { verdict: "ok", reasons: [] },
    } satisfies Partial<AgentRun>);
  }
  return run;
}

export function approveRun(id: string): AgentRun {
  const run = find(id);
  run.status = "completed";
  run.steps = [...run.steps, step("Send", "Approved and sent (mock: nothing was sent).")];
  run.transfer = run.draft ? transfer(run.draft) : null;
  return run;
}

export function rejectRun(id: string, reason?: string): AgentRun {
  const run = find(id);
  run.status = "rejected";
  run.steps = [...run.steps, step("Rejected", reason || "Rejected without a reason.")];
  return run;
}
