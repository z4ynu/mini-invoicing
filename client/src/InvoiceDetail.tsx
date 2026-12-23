import { type FormEvent, useEffect, useState } from "react";
import { fetchInvoice, type Invoice, recordPayment } from "./api";
import { formatMoney, STATUS_LABEL } from "./format";

interface Props {
  token: string;
  invoiceId: number;
  onChange: () => void;
}

export function InvoiceDetail({ token, invoiceId, onChange }: Props) {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchInvoice(token, invoiceId).then(setInvoice, (e: Error) => setError(e.message));
  }, [token, invoiceId]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      setInvoice(await recordPayment(token, invoiceId, Number(amount)));
      setAmount("");
      onChange();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (!invoice) return <p className={error ? "error" : ""}>{error || "Loading…"}</p>;

  return (
    <section>
      <h2>
        {invoice.number} <span className={`status ${invoice.status}`}>{STATUS_LABEL[invoice.status]}</span>
      </h2>
      <ul>
        {invoice.items.map((item) => (
          <li key={item.id}>
            {item.description}: {item.quantity} × {formatMoney(item.unitPrice)} = {formatMoney(item.total)}
          </li>
        ))}
      </ul>
      <p>
        Total {formatMoney(invoice.total)} · Paid {formatMoney(invoice.paid)} ·{" "}
        <strong>Balance {formatMoney(invoice.balance)}</strong>
      </p>

      <h3>Payments</h3>
      {invoice.payments.length === 0 && <p>No payments yet.</p>}
      <ul>
        {invoice.payments.map((payment) => (
          <li key={payment.id}>
            {payment.createdAt.slice(0, 10)}: {formatMoney(payment.amount)}
          </li>
        ))}
      </ul>

      {invoice.status !== "paid" && (
        <form onSubmit={submit}>
          <label>
            Amount{" "}
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>{" "}
          <button>Record payment</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
