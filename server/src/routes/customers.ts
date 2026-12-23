import { Router } from "express";
import { currentUser } from "../auth";
import type { Db } from "../db";

export function customerRoutes(db: Db) {
  const router = Router();

  router.get("/", async (_req, res) => {
    const { rows } = await db.query(
      `SELECT id, name, email FROM customers WHERE org_id = $1 ORDER BY name`,
      [currentUser(res).orgId],
    );
    res.json(rows);
  });

  router.get("/:id", async (req, res) => {
    const { rows } = await db.query(
      `SELECT id, name, email FROM customers WHERE id = $1 AND org_id = $2`,
      [Number(req.params.id), currentUser(res).orgId],
    );
    if (!rows[0]) {
      res.status(404).json({ error: "Customer not found" });
      return;
    }
    res.json(rows[0]);
  });

  return router;
}
