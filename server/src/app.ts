import express, { type NextFunction, type Request, type Response } from "express";
import { currentUser, requireUser } from "./auth";
import type { Db } from "./db";
import { customerRoutes } from "./routes/customers";
import { invoiceRoutes } from "./routes/invoices";

export function createApp(db: Db) {
  const app = express();
  app.use(express.json());
  app.use("/api", requireUser(db));

  // Every :id in this API is a positive integer.
  app.use("/api/:resource/:id", (req, res, next) => {
    if (!/^[1-9]\d{0,8}$/.test(req.params.id)) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    next();
  });

  app.get("/api/me", (_req, res) => {
    const { id, name } = currentUser(res);
    res.json({ id, name });
  });
  app.use("/api/invoices", invoiceRoutes(db));
  app.use("/api/customers", customerRoutes(db));

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  });

  return app;
}
