import type { NextFunction, Request, Response } from "express";
import type { Db } from "./db";

export interface User {
  id: number;
  orgId: number;
  name: string;
}

/** Looks up the signed-in user from the bearer token and stores it on res.locals. */
export function requireUser(db: Db) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.replace(/^Bearer /, "") ?? "";
    const { rows } = await db.query<User>(
      `SELECT id, org_id AS "orgId", name FROM users WHERE token = $1`,
      [token],
    );
    if (!rows[0]) {
      res.status(401).json({ error: "Not signed in" });
      return;
    }
    res.locals.user = rows[0];
    next();
  };
}

export const currentUser = (res: Response): User => res.locals.user;
