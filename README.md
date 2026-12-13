# wallet-flow-ui

A small Next.js UI for [wallet-flow-python](https://github.com/<you>/wallet-flow-python): see your balances, check the fee before you send, send to a saved contact, and look back at every transfer.

It only talks to the backend's API (`/api/...`), so it also works with the Spring AI version, [wallet-flow-java](https://github.com/<you>/wallet-flow-java), as long as it serves the same API.

![Send screen with the fee quote](docs/send-quote.png)

## Screens

| Screen | What you see and do | Backend topic needed |
|---|---|---|
| Wallet (`/`) | Total value in USD, each coin's balance and price, and the five latest transfers | – |
| Send (`/send`) | Pick a contact or paste an address, choose coin and amount, add a note. **Check fee** shows the fee, USD values, every balance after the transfer and any warnings; **Send** is enabled only when the funds are enough and no warning blocks it. Opens prefilled from `?to=&amount=&currency=&note=` | – (warnings: topics 10, 12) |
| Send: **Read from QR or screenshot** | Upload an image; the address (and coin) is filled in, with a note on how it was read | 4 |
| History (`/transfers`) | Every transfer, newest first: who, amount, USD value, fee, note and status | – |
| History: **Ask about your transfers** | A question in plain words; the answer, a small table and the query used | 6 |
| Contacts (`/contacts`) | Saved names and addresses; add or remove one | – |
| Assistant (`/assistant`) | Chat about your wallet. Drafted transfers show their quote, with **Edit in Send** and **Approve and send** (after a confirm step) | 2, 3 |
| Help (`/help`) | Questions about the wallet, answered from the help pages with their sources | 5 |
| Agent (`/agent`, `/agent/[id]`) | Start a run from an instruction, see runs waiting for approval, follow each run's steps, condition, quote and risk review, then approve or reject. The header shows how many runs wait for you | 8, 10 |

Errors from the backend, such as a bad address or not enough funds, are shown on the screen where they happened. Every AI answer shows the model that wrote it and, when there is one, a **View trace** link (topics 11, 13).

When an AI endpoint isn't on the backend yet (it answers 404), its screen shows a "comes with topic N" card instead of an error. The endpoints, types and rules are in [docs/ai-api-contract.md](docs/ai-api-contract.md).

Main buttons and inputs carry a stable `data-testid` (for example `send-check-fee`, `send-submit`, `assistant-input`, `agent-approve`), for browser agents and tests.

## Mock mode

To click through the AI screens before the backend has them, set this in `.env.local` and restart `npm run dev`:

```bash
NEXT_PUBLIC_AI_MOCKS=true
```

Every AI call then returns canned data from `src/lib/ai-mocks.ts` after 600 ms, built from the seed contacts (Ravi, Meera, Corner Cafe), and an amber bar under the header says so. Nothing comes from a model, and approving in mock mode sends nothing. The wallet, Send, History and Contacts screens still use the real backend.

Things to try:

- Assistant: "Send 0.2 ETH to Ravi for dinner" drafts a transfer; "Pay the cafe" drafts one to a look-alike address, which is blocked.
- Agent: start a run; it waits for your approval after the next refresh. The run to Corner Cafe is blocked by the risk review and can't be approved.

Agent runs made in mock mode live in memory until the page reloads.

## Run it

Start the backend first (see wallet-flow-python: `flask init-wallet`, then `flask run`), so the API is on `http://127.0.0.1:5000`. Then:

```bash
npm install
npm run dev            # http://localhost:3000
```

If the backend runs somewhere else, copy `.env.example` to `.env.local` and set `BACKEND_URL` (for example `http://127.0.0.1:5001` on macOS, where port 5000 is often taken). Restart `npm run dev` after changing it.

## How it connects to the backend

The browser only calls this app. `next.config.ts` forwards every `/api/...` request to `BACKEND_URL`, so the backend needs no CORS setup:

```
browser → localhost:3000/api/wallet → (Next.js rewrite) → BACKEND_URL/api/wallet
```

`BACKEND_URL` is read when `npm run dev` starts or when `npm run build` runs, so for `npm run build && npm start` set it before building.

## Project structure

```
src/
├── app/
│   ├── layout.tsx            # header, navigation and page frame
│   ├── page.tsx              # wallet overview
│   ├── send/page.tsx         # send form with the fee quote
│   ├── transfers/page.tsx    # history, with Ask about your transfers
│   ├── contacts/page.tsx     # contacts
│   ├── assistant/page.tsx    # assistant chat and drafts
│   ├── help/page.tsx         # help with sources
│   └── agent/
│       ├── page.tsx          # start a run, runs waiting for approval, all runs
│       └── [id]/             # one run: steps, condition, quote, risk review, approve or reject
├── components/
│   ├── transfer-table.tsx    # transfers table, used on Wallet and History
│   ├── error-box.tsx         # backend errors, with details
│   ├── page-header.tsx       # screen title, one line on its purpose, optional action
│   ├── loading.tsx           # loading line with pulsing dots
│   ├── nav-links.tsx         # header links, with the current screen marked
│   ├── address.tsx           # full address in groups of four, for checking
│   ├── quote-card.tsx        # a transfer quote with its warnings (Send, assistant drafts, agent runs)
│   ├── confirm-button.tsx    # a button with a confirm step, for anything that sends
│   ├── sent-notice.tsx       # "Sent …" with a link to History
│   ├── ai-meta.tsx           # model name and trace link under every AI answer
│   ├── coming-soon.tsx       # "comes with topic N" card when an endpoint answers 404
│   ├── approvals-count.tsx   # runs waiting for approval, in the header
│   ├── run-status-badge.tsx  # agent run status
│   └── run-steps.tsx         # agent run timeline
└── lib/
    ├── api.ts                # typed calls to /api/...
    ├── ai-api.ts             # typed calls to the AI endpoints (or the mocks)
    ├── ai-mocks.ts           # canned AI answers for mock mode
    └── format.ts             # USD, times and short addresses
```

The theme lives in `src/app/globals.css`: the slate and blue colours are remapped there (a cool ink neutral, and cobalt for actions), and the fonts are IBM Plex Sans and IBM Plex Mono, loaded with `next/font` in `layout.tsx`. Shared styles are Tailwind utilities in the same file: `card`, `btn` / `btn-sm` with `btn-primary`, `btn-secondary` or `btn-dark`, `input` and `chip`.

Built with Next.js 16 (App Router, Cache Components), React 19, TypeScript and Tailwind CSS 4. `AGENTS.md` is written by Next.js for coding agents; leave it in.
