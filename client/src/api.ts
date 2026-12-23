export interface InvoiceSummary {
  id: number;
  number: string;
  issuedOn: string;
  customerName: string;
  total: number;
  paid: number;
  refunded: number;
  balance: number;
  status: "unpaid" | "partial" | "paid";
}

export interface Invoice extends InvoiceSummary {
  items: { id: number; description: string; quantity: number; unitPrice: number; total: number }[];
  payments: { id: number; amount: number; createdAt: string }[];
  refunds: { id: number; amount: number; createdAt: string }[];
}

async function request<T>(token: string, path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? "Request failed");
  return body;
}

export const fetchInvoices = (token: string) => request<InvoiceSummary[]>(token, "/invoices");

export const fetchInvoice = (token: string, id: number) => request<Invoice>(token, `/invoices/${id}`);

export const recordPayment = (token: string, id: number, amount: number) =>
  request<Invoice>(token, `/invoices/${id}/payments`, {
    method: "POST",
    body: JSON.stringify({ amount }),
  });

export const recordRefund = (token: string, id: number, amount: number) =>
  request<Invoice>(token, `/invoices/${id}/refunds`, {
    method: "POST",
    body: JSON.stringify({ amount }),
  });
