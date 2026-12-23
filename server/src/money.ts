export interface LineItem {
  quantity: number;
  unitPrice: number;
}

export type InvoiceStatus = "unpaid" | "partial" | "paid";

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function lineTotal(item: LineItem): number {
  return roundMoney(item.quantity * item.unitPrice);
}

function toCents(value: number): number {
  return Math.round(value * 100);
}

function fromCents(cents: number): number {
  return cents / 100;
}


//used integer cents so comparisons become exact and it will make refund calculations safer
export function invoiceTotals(
  items: LineItem[],
  payments: { amount: number }[],
) {
  const totalCents = items.reduce(
    (sum, item) => sum + toCents(lineTotal(item)),
    0,
  );

  const paidCents = payments.reduce(
    (sum, payment) => sum + toCents(payment.amount),
    0,
  );

  const balanceCents = totalCents - paidCents;

  let status: InvoiceStatus = "partial";

  if (balanceCents <= 0) {
    status = "paid";
  } else if (paidCents === 0) {
    status = "unpaid";
  }

  return {
    total: fromCents(totalCents),
    paid: fromCents(paidCents),
    balance: fromCents(balanceCents),
    status,
  };
}
