/** Pure pricing rules for rentals (no I/O, unit-tested in pricing.spec.ts). */

export const DAY_MS = 86_400_000;
export const MAX_RENTAL_DAYS = 30;

/** "2026-12-05" (or a full ISO string) -> Date at 00:00 UTC of that day. */
export function parseDay(value: string | Date): Date {
  const d = new Date(value);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/** Inclusive number of rental days: same-day pickup and return = 1 day. */
export function rentalDays(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / DAY_MS) + 1;
}

/** Long-rental discount; booking a whole kit adds 5% on top. */
export function discountRate(days: number, isKit: boolean): number {
  const base = days >= 7 ? 0.2 : days >= 3 ? 0.1 : 0;
  return Math.round((base + (isKit ? 0.05 : 0)) * 100) / 100;
}

export type PricedLine = { pricePerDay: number; deposit: number; quantity: number };

export function quote(lines: PricedLine[], days: number, isKit: boolean) {
  const perDay = lines.reduce((s, l) => s + l.pricePerDay * l.quantity, 0);
  const subtotal = perDay * days;
  const rate = discountRate(days, isKit);
  const discount = Math.round(subtotal * rate);
  const deposit = lines.reduce((s, l) => s + l.deposit * l.quantity, 0);
  return { perDay, days, subtotal, discountRate: rate, discount, total: subtotal - discount, deposit };
}
