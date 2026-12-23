import type { Express } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { createDb } from "../src/db";

const MARIA = "Bearer demo-maria"; // Harbor Plumbing

let app: Express;

beforeEach(async () => {
  app = createApp(await createDb());
});

describe("invoices API", () => {
  it("rejects requests without a valid token", async () => {
    await request(app).get("/api/invoices").expect(401);
  });

  it("lists the invoices for the signed-in user's organisation", async () => {
    const res = await request(app)
      .get("/api/invoices")
      .set("Authorization", MARIA)
      .expect(200);
    expect(res.body.map((i: { number: string }) => i.number)).toEqual([
      "HP-1001",
      "HP-1002",
      "HP-1003",
      "HP-1004",
      "HP-1005",
    ]);
  });

  it("returns an invoice with its items and payments", async () => {
    const res = await request(app)
      .get("/api/invoices/1")
      .set("Authorization", MARIA)
      .expect(200);
    expect(res.body).toMatchObject({
      number: "HP-1001",
      total: 500,
      paid: 500,
      balance: 0,
      status: "paid",
    });
    expect(res.body.items).toHaveLength(2);
    expect(res.body.payments).toHaveLength(1);
  });

  it("marks an exactly paid invoice as paid", async () => {
    const res = await request(app)
      .get("/api/invoices/2")
      .set("Authorization", MARIA)
      .expect(200);
    expect(res.body).toMatchObject({
      number: "HP-1002",
      total: 820.1,
      paid: 820.1,
      balance: 0,
      status: "paid",
    });
    expect(res.body.items).toHaveLength(2);
    expect(res.body.payments).toHaveLength(3);
  });

  it("records a payment", async () => {
    const res = await request(app)
      .post("/api/invoices/7/payments")
      .set("Authorization", MARIA)
      .send({ amount: 200 })
      .expect(201);
    expect(res.body).toMatchObject({
      paid: 200,
      balance: 745,
      status: "partial",
    });
  });

  it("rejects a payment larger than the balance", async () => {
    await request(app)
      .post("/api/invoices/7/payments")
      .set("Authorization", MARIA)
      .send({ amount: 1000 })
      .expect(400);
  });

  //return 404 instead of 403 so that it doesn't reveal whether another orgs invoice exists
  it("does not return another organisation's invoice", async () => {
    const res = await request(app)
      .get("/api/invoices/3")
      .set("Authorization", MARIA)
      .expect(404);

    expect(res.body).toEqual({ error: "Invoice not found" });
  });

  //refunding test for task 3
  it("records a refund", async () => {
    const res = await request(app)
      .post("/api/invoices/1/refunds")
      .set("Authorization", MARIA)
      .send({ amount: 25.5 })
      .expect(201);

    expect(res.body).toMatchObject({
      number: "HP-1001",
      total: 500,
      paid: 500,
      refunded: 25.5,
      balance: 25.5,
      status: "partial",
    });

    expect(res.body.refunds).toHaveLength(1);
    expect(res.body.refunds[0]).toMatchObject({
      amount: 25.5,
    });
  });


  //over-refund protection
  it("rejects a refund larger than the refundable amount", async () => {
  const res = await request(app)
    .post("/api/invoices/1/refunds")
    .set("Authorization", MARIA)
    .send({ amount: 501 })
    .expect(400);

  expect(res.body).toEqual({
    error: "Refund is more than the refundable amount",
  });
});

//cross-organization protection
it("does not refund another organisation's invoice", async () => {
  const res = await request(app)
    .post("/api/invoices/3/refunds")
    .set("Authorization", MARIA)
    .send({ amount: 10 })
    .expect(404);

  expect(res.body).toEqual({
    error: "Invoice not found",
  });
});

//invalid amount protection
it("rejects an invalid refund amount", async () => {
  const res = await request(app)
    .post("/api/invoices/1/refunds")
    .set("Authorization", MARIA)
    .send({ amount: 0 })
    .expect(400);

  expect(res.body).toEqual({
    error: "Amount must be a positive number",
  });
});
});
