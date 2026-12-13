// Calls to the backend API. Paths are relative: next.config.ts forwards /api/* to BACKEND_URL.
// Amounts arrive as decimal strings, so no precision is lost on the way.

export type Balance = { currency: string; amount: string; usd_value: string | null };
export type Wallet = { balances: Balance[]; total_usd: string; rates: Record<string, string> };

export type Contact = { name: string; address: string; currency: string };

export type TransferRequest = { to_address: string; amount: string; currency: string; note?: string };

// A reason to look twice before sending. "block" means the transfer must not be sent as it is.
export type Warning = {
  code: "LOOKALIKE_CONTACT" | "NEW_ADDRESS" | "DAILY_LIMIT" | "LARGE_AMOUNT" | (string & {});
  message: string;
  severity: "warn" | "block";
};

export type Quote = {
  to_address: string;
  contact: string | null;
  amount: string;
  currency: string;
  fee: string;
  fee_currency: string;
  usd_amount: string | null;
  usd_fee: string | null;
  balances_after: Record<string, string>;
  enough_funds: boolean;
  warnings?: Warning[];
};

export type Transfer = {
  id: string;
  to_address: string;
  contact: string | null;
  amount: string;
  currency: string;
  fee: string;
  fee_currency: string;
  usd_amount: string | null;
  note: string;
  status: string;
  provider_id: string;
  created_at: string;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details: string[] = [],
  ) {
    super(message);
  }
}

// JSON bodies are sent as JSON; FormData (file uploads) is sent as multipart and the browser sets its own header.
export async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      cache: "no-store",
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: isForm ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the app. Is it still running?");
  }

  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.error ?? "The backend didn't answer. Is the Flask API running at BACKEND_URL?";
    throw new ApiError(response.status, message, data?.details ?? []);
  }
  return data as T;
}

export const getWallet = () => call<Wallet>("/api/wallet");

export const listContacts = () => call<{ contacts: Contact[] }>("/api/contacts").then((d) => d.contacts);
export const saveContact = (contact: Contact) => call<Contact>("/api/contacts", "POST", contact);
export const deleteContact = (name: string) => call<void>(`/api/contacts/${encodeURIComponent(name)}`, "DELETE");

export const quoteTransfer = (request: TransferRequest) => call<Quote>("/api/transfers/quote", "POST", request);
export const sendTransfer = (request: TransferRequest) => call<Transfer>("/api/transfers", "POST", request);
export const listTransfers = (limit = 50) =>
  call<{ transfers: Transfer[] }>(`/api/transfers?limit=${limit}`).then((d) => d.transfers);
