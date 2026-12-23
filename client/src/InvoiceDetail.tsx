import { type FormEvent, useEffect, useState } from "react";
import { fetchInvoice, type Invoice, recordPayment, recordRefund } from "./api";
import { formatMoney, STATUS_LABEL } from "./format";

interface Props {
  token: string;
  invoiceId: number;
  onChange: () => void;
}

export function InvoiceDetail({ token, invoiceId, onChange }: Props) {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [refundAmount, setRefundAmount] = useState("");
  const [pendingAction, setPendingAction] = useState<"payment" | "refund" | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchInvoice(token, invoiceId).then(setInvoice, (e: Error) => setError(e.message));
  }, [token, invoiceId]);

  async function submitPayment(event: FormEvent) {
    event.preventDefault();
    setError("");
    setPendingAction("payment");
    try {
      setInvoice(await recordPayment(token, invoiceId, Number(paymentAmount)));
      setPaymentAmount("");
      onChange();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPendingAction(null);
    }
  }

  async function submitRefund(event: FormEvent) {
    event.preventDefault();
    setError("");
    setPendingAction("refund");
    try {
      setInvoice(await recordRefund(token, invoiceId, Number(refundAmount)));
      setRefundAmount("");
      onChange();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPendingAction(null);
    }
  }

  if (!invoice) {
    return (
      <p className={error ? "error" : ""} role={error ? "alert" : undefined}>
        {error || "Loading…"}
      </p>
    );
  }

  const refundable = Math.max(0, Math.round((invoice.paid - invoice.refunded) * 100) / 100);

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
        Total {formatMoney(invoice.total)} · Paid {formatMoney(invoice.paid)} · Refunded{" "}
        {formatMoney(invoice.refunded)} ·{" "}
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

      <h3>Refunds</h3>
      {invoice.refunds.length === 0 && <p>No refunds yet.</p>}
      <ul>
        {invoice.refunds.map((refund) => (
          <li key={refund.id}>
            {refund.createdAt.slice(0, 10)}: {formatMoney(refund.amount)}
          </li>
        ))}
      </ul>

      <div className="invoice-actions">
        {invoice.status !== "paid" && (
          <form onSubmit={submitPayment}>
            <label>
              Payment amount{" "}
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                disabled={pendingAction !== null}
              />
            </label>{" "}
            <button type="submit" disabled={pendingAction !== null}>
              {pendingAction === "payment" ? "Recording…" : "Record payment"}
            </button>
          </form>
        )}

        {refundable > 0 && (
          <form onSubmit={submitRefund}>
            <label>
              Refund amount{" "}
              <input
                type="number"
                min="0.01"
                max={refundable}
                step="0.01"
                required
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                disabled={pendingAction !== null}
              />
            </label>{" "}
            <button type="submit" disabled={pendingAction !== null}>
              {pendingAction === "refund" ? "Recording…" : "Record refund"}
            </button>
            <small> Up to {formatMoney(refundable)} is refundable.</small>
          </form>
        )}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
