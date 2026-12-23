import { Router } from "express";
import { currentUser } from "../auth";
import type { Db } from "../db";
import { listInvoices, loadInvoiceForOrg } from "../invoices";

export function invoiceRoutes(db: Db) {
  const router = Router();
  router.get("/", async (_req, res) => {
    res.json(await listInvoices(db, currentUser(res).orgId));
  });

  router.get("/:id", async (req, res) => {
  const invoice = await loadInvoiceForOrg(
    db,
    Number(req.params.id),
    currentUser(res).orgId,
  );

  if (!invoice) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }

  res.json(invoice);
});

  router.post("/:id/payments", async (req, res) => {
  const invoiceId = Number(req.params.id);
  const orgId = currentUser(res).orgId;

  const invoice = await loadInvoiceForOrg(db, invoiceId, orgId);

  if (!invoice) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }

  const amount = req.body?.amount;

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount < 0.01
  ) {
    res.status(400).json({ error: "Amount must be a positive number" });
    return;
  }

  if (amount > invoice.balance) {
    res.status(400).json({
      error: "Payment is more than the balance due",
    });
    return;
  }

  await db.query(
    `INSERT INTO payments (invoice_id, amount) VALUES ($1, $2)`,
    [invoiceId, amount],
  );

  res.status(201).json(
    await loadInvoiceForOrg(db, invoiceId, orgId),
  );
});

router.post("/:id/refunds", async (req, res) => {
  const invoiceId = Number(req.params.id);
  const orgId = currentUser(res).orgId;

  const invoice = await loadInvoiceForOrg(db, invoiceId, orgId);

  if (!invoice) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }

  const amount = req.body?.amount;

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount < 0.01
  ) {
    res.status(400).json({
      error: "Amount must be a positive number",
    });
    return;
  }

  const amountCents = Math.round(amount * 100);
  const refundableCents =
    Math.round(invoice.paid * 100) -
    Math.round(invoice.refunded * 100);

  if (amountCents > refundableCents) {
    res.status(400).json({
      error: "Refund is more than the refundable amount",
    });
    return;
  }

  await db.query(
    `INSERT INTO refunds (invoice_id, amount) VALUES ($1, $2)`,
    [invoiceId, amountCents / 100],
  );

  res.status(201).json(
    await loadInvoiceForOrg(db, invoiceId, orgId),
  );
});

return router;
}