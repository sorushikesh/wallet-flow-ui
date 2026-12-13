# wallet-flow-ui

A Next.js UI for [wallet-flow-python](https://github.com/<you>/wallet-flow-python): check balances, send to contacts, see your history, and use the AI assistant and agent.

![Send screen with the fee quote](docs/send-quote.png)

## Run it

Start the backend first (`flask init-wallet`, then `flask run`), then:

```bash
npm install
npm run dev            # http://localhost:3000
```

## Settings

Copy `.env.example` to `.env.local`, then restart `npm run dev`.

| Variable | What it does |
|---|---|
| `BACKEND_URL` | Where the backend runs. Default: `http://127.0.0.1:5000` |
| `NEXT_PUBLIC_AI_MOCKS` | `true` uses canned AI answers instead of the backend. Nothing is sent |

## Screens

| Screen | What it does | Backend topic |
|---|---|---|
| Wallet `/` | Balances, total in USD, latest transfers | – |
| Send `/send` | Check the fee, then send. Can read an address from a QR code or screenshot | – (QR: 4) |
| History `/transfers` | Every transfer. Ask questions about them | – (questions: 6) |
| Contacts `/contacts` | Add or remove saved addresses | – |
| Assistant `/assistant` | Chat; drafts transfers for you to approve | 2, 3 |
| Help `/help` | Answers from the help pages, with sources | 5 |
| Agent `/agent` | Runs an instruction, then waits for your approval | 8, 10 |

Until the backend has an AI feature, its screen shows a "comes with topic N" card. The AI endpoints are described in [docs/ai-api-contract.md](docs/ai-api-contract.md).
