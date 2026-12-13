# AI API contract

The API that wallet-flow-ui expects from the backend for the AI features (FR-15 to FR-28). The backend adds these endpoints topic by topic; until an endpoint exists it answers 404, and the UI shows a "Coming with topic N" card in its place.

The same types are in [`src/lib/ai-api.ts`](../src/lib/ai-api.ts).

## Rules

- Paths are under `/api`, as for the existing endpoints. The UI forwards them to `BACKEND_URL`.
- All amounts are decimal strings, never numbers.
- Errors use the existing shape, `{ "error": "message", "details": ["..."] }`, with a 4xx or 5xx status.
- Every AI response carries `meta`, so the UI can show which model answered and link to its trace.
- No endpoint here sends a transfer on its own. A transfer is sent only by `POST /api/transfers` or by approving an agent run, and both follow a person's click.

| FR | Topic | Endpoint |
|---|---|---|
| FR-16, FR-17 | 2, 3 | `POST /api/assistant/chat` |
| FR-18 | 4 | `POST /api/assistant/read-address` |
| FR-19 | 5 | `POST /api/assistant/help` |
| FR-20 | 6 | `POST /api/assistant/questions` |
| FR-22, FR-24 | 8, 10 | `/api/agent/runs…` |
| FR-24, FR-26 | 10, 12 | `warnings` on the transfer quote |
| FR-25, FR-27 | 11, 13 | `meta` on every AI response |

## Types

```ts
// Reused from the existing API (src/lib/api.ts): TransferRequest, Quote, Transfer.

type AiMeta = { model: string; trace_url: string | null };

type Warning = {
  code: "LOOKALIKE_CONTACT" | "NEW_ADDRESS" | "DAILY_LIMIT" | "LARGE_AMOUNT" | string;
  message: string;
  severity: "warn" | "block";
};
// Quote gains: warnings?: Warning[]
// "block" means the transfer must not be sent as it is: the UI disables sending.
// A missing `warnings` field is treated as an empty list.
```

## FR-16, FR-17 · Assistant chat

`POST /api/assistant/chat`. The UI sends the whole thread each time.

```ts
type ChatMessage = { role: "user" | "assistant"; content: string };
type ChatRequest = { messages: ChatMessage[] };
type ChatResponse = { reply: string; draft: TransferRequest | null; quote: Quote | null; meta: AiMeta };
```

When the person asks to send, `draft` holds the transfer and `quote` its quote. The UI shows them and sends only after the person confirms.

## FR-18 · Read an address from an image

`POST /api/assistant/read-address`, `multipart/form-data` with the image in the field `image`.

```ts
type ReadAddressResponse = {
  address: string | null;
  currency: "BTC" | "ETH" | null;
  method: "qr" | "vision" | "none"; // "vision": read by a model, so the person must check it
  contact: string | null;           // the contact whose address this is, if any
  meta: AiMeta;
};
```

## FR-19 · Help with citations

`POST /api/assistant/help`

```ts
type HelpRequest = { question: string };
type Citation = { title: string; path: string; excerpt: string };
type HelpResponse = { answer: string; citations: Citation[]; meta: AiMeta };
```

## FR-20 · Questions about your transfers

`POST /api/assistant/questions`

```ts
type QuestionRequest = { question: string };
type QuestionResponse = {
  answer: string;
  rows: Record<string, string>[] | null; // shown as a table; the columns are the keys of the first row
  query: string | null;                  // the read-only query that produced the answer
  meta: AiMeta;
};
```

## FR-22, FR-24 · Agent runs

| Method and path | Body | Response |
|---|---|---|
| `POST /api/agent/runs` | `{ instruction }` | `AgentRun`, 201 |
| `GET /api/agent/runs?status=<status>` | | `{ runs: AgentRun[] }`, newest first; `status` is optional |
| `GET /api/agent/runs/{id}` | | `AgentRun` |
| `POST /api/agent/runs/{id}/approve` | | `AgentRun` |
| `POST /api/agent/runs/{id}/reject` | `{ reason?: string }` | `AgentRun` |

```ts
type RunStatus = "running" | "waiting_approval" | "approved" | "rejected" | "completed" | "failed";
type RunStep = { name: string; status: "done" | "failed" | "skipped"; detail: string; at: string };
type RiskReview = { verdict: "ok" | "warn" | "block"; reasons: string[] };
type AgentRun = {
  id: string;
  instruction: string;
  status: RunStatus;
  steps: RunStep[];
  condition: { text: string; met: boolean | null } | null;
  draft: TransferRequest | null;
  quote: Quote | null;
  risk_review: RiskReview | null; // "block": the run can't be approved
  transfer: Transfer | null;      // set once the approved transfer is sent
  created_at: string;
  meta: AiMeta;
};
```

The UI fetches a `running` run again every 2 seconds until its status changes. It shows Approve and Reject only for `waiting_approval`, and disables Approve when the risk verdict is `block`.
