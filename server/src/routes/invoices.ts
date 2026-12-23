import { Router } from "express";
import { currentUser } from "../auth";
import type { Db } from "../db";
import { listInvoices, loadInvoice } from "../invoices";

export function invoiceRoutes(db: Db) {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.json(await listInvoices(db, currentUser(res).orgId));
  });

  router.get("/:id", async (req, res) => {
    const invoice = await loadInvoice(db, Number(req.params.id));
    if (!invoice) {
      res.status(404).json({ error: "Invoice not found" });
      return;
    }
    res.json(invoice);
  });

  router.post("/:id/payments", async (req, res) => {
    const invoiceId = Number(req.params.id);
    const { rows } = await db.query(`SELECT id FROM invoices WHERE id = $1 AND org_id = $2`, [
      invoiceId,
      currentUser(res).orgId,
    ]);
    const invoice = rows[0] ? await loadInvoice(db, invoiceId) : null;
    if (!invoice) {
      res.status(404).json({ error: "Invoice not found" });
      return;
    }

    const amount = req.body?.amount;
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0.01) {
      res.status(400).json({ error: "Amount must be a positive number" });
      return;
    }
    if (amount > invoice.balance) {
      res.status(400).json({ error: "Payment is more than the balance due" });
      return;
    }

    await db.query(`INSERT INTO payments (invoice_id, amount) VALUES ($1, $2)`, [invoiceId, amount]);
    res.status(201).json(await loadInvoice(db, invoiceId));
  });

  return router;
}
