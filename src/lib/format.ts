export function inr(value: number, compact = true): string {
  if (compact && Math.abs(value) >= 10000000) return `Rs ${(value / 10000000).toFixed(2)} cr`;
  if (compact && Math.abs(value) >= 100000) return `Rs ${(value / 100000).toFixed(1)} lakh`;
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: value >= 100 ? 0 : 2,
  }).format(value);
}

export function numberIN(value: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value);
}

export function pct(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}
