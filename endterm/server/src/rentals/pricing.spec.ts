import { discountRate, parseDay, quote, rentalDays } from './pricing.js';

describe('pricing', () => {
  it('counts rental days inclusively', () => {
    expect(rentalDays(parseDay('2026-12-05'), parseDay('2026-12-05'))).toBe(1);
    expect(rentalDays(parseDay('2026-12-05'), parseDay('2026-12-07'))).toBe(3);
  });

  it('applies long-rental and kit discounts', () => {
    expect(discountRate(2, false)).toBe(0);
    expect(discountRate(3, false)).toBe(0.1);
    expect(discountRate(7, false)).toBe(0.2);
    expect(discountRate(7, true)).toBeCloseTo(0.25);
  });

  it('builds a quote from priced lines', () => {
    const q = quote(
      [
        { pricePerDay: 10000, deposit: 100000, quantity: 1 },
        { pricePerDay: 2000, deposit: 10000, quantity: 2 },
      ],
      3,
      false,
    );
    expect(q.perDay).toBe(14000);
    expect(q.subtotal).toBe(42000);
    expect(q.discount).toBe(4200);
    expect(q.total).toBe(37800);
    expect(q.deposit).toBe(120000);
  });
});
