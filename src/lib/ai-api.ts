// Calls to the backend's AI endpoints. The contract is in docs/ai-api-contract.md.
// With NEXT_PUBLIC_AI_MOCKS=true every call returns canned data from ai-mocks.ts instead of calling the backend.

import { ApiError, call, sendTransfer, type Quote, type Transfer, type TransferRequest } from "@/lib/api";
import * as mocks from "@/lib/ai-mocks";

export type { Warning } from "@/lib/api";

export type AiMeta = { model: string; trace_url: string | null };

// FR-16, FR-17
export type ChatMessage = { role: "user" | "assistant"; content: string };
export type ChatRequest = { messages: ChatMessage[] };
export type ChatResponse = { reply: string; draft: TransferRequest | null; quote: Quote | null; meta: AiMeta };

// FR-18
export type ReadAddressResponse = {
  address: string | null;
  currency: "BTC" | "ETH" | null;
  method: "qr" | "vision" | "none";
  contact: string | null;
  meta: AiMeta;
};

// FR-19
export type HelpRequest = { question: string };
export type Citation = { title: string; path: string; excerpt: string };
export type HelpResponse = { answer: string; citations: Citation[]; meta: AiMeta };

// FR-20
export type QuestionRequest = { question: string };
export type QuestionResponse = {
  answer: string;
  rows: Record<string, string>[] | null;
  query: string | null;
  meta: AiMeta;
};

// FR-22, FR-24
export type RunStatus = "running" | "waiting_approval" | "approved" | "rejected" | "completed" | "failed";
export type RunStep = { name: string; status: "done" | "failed" | "skipped"; detail: string; at: string };
export type RiskReview = { verdict: "ok" | "warn" | "block"; reasons: string[] };
export type AgentRun = {
  id: string;
  instruction: string;
  status: RunStatus;
  steps: RunStep[];
  condition: { text: string; met: boolean | null } | null;
  draft: TransferRequest | null;
  quote: Quote | null;
  risk_review: RiskReview | null;
  transfer: Transfer | null;
  created_at: string;
  meta: AiMeta;
};

export const MOCKS_ON = process.env.NEXT_PUBLIC_AI_MOCKS === "true";

// The feature's endpoint is not on the backend yet: show ComingSoon instead of an error.
export const notBuilt = (error: unknown) => error instanceof ApiError && error.status === 404;

// Mock answers arrive after 600 ms, as copies, so screens can't change the canned data.
function mock<T>(answer: () => T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(answer())), 600));
}

export const chat = (request: ChatRequest) =>
  MOCKS_ON ? mock(() => mocks.chat(request)) : call<ChatResponse>("/api/assistant/chat", "POST", request);

export function readAddress(image: File) {
  if (MOCKS_ON) return mock(mocks.readAddress);
  const form = new FormData();
  form.append("image", image);
  return call<ReadAddressResponse>("/api/assistant/read-address", "POST", form);
}

export const askHelp = (request: HelpRequest) =>
  MOCKS_ON ? mock(mocks.help) : call<HelpResponse>("/api/assistant/help", "POST", request);

export const askQuestion = (request: QuestionRequest) =>
  MOCKS_ON ? mock(mocks.question) : call<QuestionResponse>("/api/assistant/questions", "POST", request);

export const createRun = (instruction: string) =>
  MOCKS_ON ? mock(() => mocks.createRun(instruction)) : call<AgentRun>("/api/agent/runs", "POST", { instruction });

export const listRuns = (status?: RunStatus) =>
  (MOCKS_ON
    ? mock(() => mocks.listRuns(status))
    : call<{ runs: AgentRun[] }>(`/api/agent/runs${status ? `?status=${status}` : ""}`)
  ).then((d) => d.runs);

export const getRun = (id: string) =>
  MOCKS_ON ? mock(() => mocks.getRun(id)) : call<AgentRun>(`/api/agent/runs/${encodeURIComponent(id)}`);

export const approveRun = (id: string) =>
  MOCKS_ON ? mock(() => mocks.approveRun(id)) : call<AgentRun>(`/api/agent/runs/${encodeURIComponent(id)}/approve`, "POST");

export const rejectRun = (id: string, reason?: string) =>
  MOCKS_ON
    ? mock(() => mocks.rejectRun(id, reason))
    : call<AgentRun>(`/api/agent/runs/${encodeURIComponent(id)}/reject`, "POST", reason ? { reason } : {});

// Sends an assistant draft after the person confirms. In mock mode nothing is sent.
export const sendDraft = (draft: TransferRequest) => (MOCKS_ON ? mock(() => mocks.transfer(draft)) : sendTransfer(draft));
