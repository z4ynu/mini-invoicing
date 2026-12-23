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

export function invoiceTotals(items: LineItem[], payments: { amount: number }[]) {
  const total = items.reduce((sum, item) => sum + lineTotal(item), 0);
  const paid = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const balance = total - paid;

  let status: InvoiceStatus = "partial";
  if (balance <= 0) status = "paid";
  else if (paid === 0) status = "unpaid";

  return { total, paid, balance, status };
}
