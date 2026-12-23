const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatMoney = (value: number) => usd.format(value);

export const STATUS_LABEL = { unpaid: "Unpaid", partial: "Partially paid", paid: "Paid" } as const;
