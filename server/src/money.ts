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
//2nd change for task 3: to calculate invoice total -> sum payments -> sum refunds -> calculate net paid -> calculate remaining balance -> determine status 
export function invoiceTotals(
  items: LineItem[],
  payments: { amount: number }[],
  refunds: { amount: number }[] = [],
) {
  const totalCents = items.reduce(
    (sum, item) => sum + toCents(lineTotal(item)),
    0,
  );

  const paidCents = payments.reduce(
    (sum, payment) => sum + toCents(payment.amount),
    0,
  );

  const refundedCents = refunds.reduce(
    (sum, refund) => sum + toCents(refund.amount),
    0,
  );

  const netPaidCents = paidCents - refundedCents;
  const balanceCents = totalCents - netPaidCents;

  let status: InvoiceStatus = "partial";

  if (balanceCents <= 0) {
    status = "paid";
  } else if (netPaidCents <= 0) {
    status = "unpaid";
  }

  return {
    total: fromCents(totalCents),
    paid: fromCents(paidCents),
    refunded: fromCents(refundedCents),
    balance: fromCents(balanceCents),
    status,
  };
}


