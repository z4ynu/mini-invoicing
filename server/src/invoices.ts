import type { Db } from "./db";
import { invoiceTotals, lineTotal } from "./money";

interface InvoiceRow {
  id: number;
  number: string;
  issuedOn: string;
  customerName: string;
}

const SELECT_INVOICE = `
  SELECT i.id, i.number, i.issued_on AS "issuedOn", c.name AS "customerName"
  FROM invoices i
  JOIN customers c ON c.id = i.customer_id`;

/** Loads one invoice with its line items, payments and totals. */

//my comment: loads invoice for org instead
export async function loadInvoiceForOrg(
  db: Db,
  invoiceId: number,
  orgId: number,
) {
  const { rows } = await db.query<InvoiceRow>(
    //the additional AND condition is to ensure that invoice belongs to signed-in users org
    `${SELECT_INVOICE} WHERE i.id = $1 AND i.org_id = $2`,
    [invoiceId, orgId],
  );

  if (!rows[0]) return null;

  return withDetails(db, rows[0]);
}

export async function listInvoices(db: Db, orgId: number) {
  const { rows } = await db.query<InvoiceRow>(
    `${SELECT_INVOICE} WHERE i.org_id = $1 ORDER BY i.id`,
    [orgId],
  );
  const invoices = await Promise.all(rows.map((row) => withDetails(db, row)));
  return invoices.map(({ items, payments, ...summary }) => summary);
}

// numeric columns come back from Postgres as strings, hence the Number() calls.
async function withDetails(db: Db, invoice: InvoiceRow) {
  const itemRows = await db.query<{
    id: number;
    description: string;
    quantity: string;
    unitPrice: string;
  }>(
    `SELECT id, description, quantity, unit_price AS "unitPrice"
     FROM line_items WHERE invoice_id = $1 ORDER BY id`,
    [invoice.id],
  );
  const paymentRows = await db.query<{
    id: number;
    amount: string;
    createdAt: Date;
  }>(
    `SELECT id, amount, created_at AS "createdAt"
     FROM payments WHERE invoice_id = $1 ORDER BY created_at, id`,
    [invoice.id],
  );

  //refund for task 3
  const refundRows = await db.query<{
    id: number;
    amount: string;
    createdAt: Date;
  }>(
    `SELECT id, amount, created_at AS "createdAt"
   FROM refunds
   WHERE invoice_id = $1
   ORDER BY created_at, id`,
    [invoice.id],
  );

  const items = itemRows.rows.map((row) => {
    const item = {
      ...row,
      quantity: Number(row.quantity),
      unitPrice: Number(row.unitPrice),
    };
    return { ...item, total: lineTotal(item) };
  });
  const payments = paymentRows.rows.map((row) => ({
    ...row,
    amount: Number(row.amount),
  }));

  const refunds = refundRows.rows.map((row) => ({
    ...row,
    amount: Number(row.amount),
  }));

  return {
    ...invoice,
    items,
    payments,
    refunds,
    ...invoiceTotals(items, payments, refunds),
  };

  return { ...invoice, items, payments, ...invoiceTotals(items, payments) };
}
