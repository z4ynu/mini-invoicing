import { useCallback, useEffect, useState } from "react";
import { fetchInvoices, type InvoiceSummary } from "./api";
import { formatMoney, STATUS_LABEL } from "./format";
import { InvoiceDetail } from "./InvoiceDetail";

// Stand-in for a real login screen.
const DEMO_USERS = [
  { name: "Maria (Harbor Plumbing)", token: "demo-maria" },
  { name: "Devon (Summit Cleaning)", token: "demo-devon" },
];

export function App() {
  const [token, setToken] = useState(DEMO_USERS[0].token);
  return (
    <main>
      <header>
        <h1>Mini Invoicing</h1>
        <label>
          Signed in as{" "}
          <select value={token} onChange={(e) => setToken(e.target.value)}>
            {DEMO_USERS.map((user) => (
              <option key={user.token} value={user.token}>
                {user.name}
              </option>
            ))}
          </select>
        </label>
      </header>
      <Invoices key={token} token={token} />
    </main>
  );
}

function Invoices({ token }: { token: string }) {
  const [invoices, setInvoices] = useState<InvoiceSummary[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(() => {
    fetchInvoices(token).then(setInvoices, (e: Error) => setError(e.message));
  }, [token]);

  useEffect(refresh, [refresh]);

  return (
    <>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Customer</th>
            <th>Issued</th>
            <th className="num">Total</th>
            <th className="num">Balance</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr key={invoice.id} className={invoice.id === selectedId ? "selected" : ""}>
              <td>
                <button className="link" onClick={() => setSelectedId(invoice.id)}>
                  {invoice.number}
                </button>
              </td>
              <td>{invoice.customerName}</td>
              <td>{invoice.issuedOn}</td>
              <td className="num">{formatMoney(invoice.total)}</td>
              <td className="num">{formatMoney(invoice.balance)}</td>
              <td>
                <span className={`status ${invoice.status}`}>{STATUS_LABEL[invoice.status]}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {selectedId !== null && (
        <InvoiceDetail key={selectedId} token={token} invoiceId={selectedId} onChange={refresh} />
      )}
    </>
  );
}
