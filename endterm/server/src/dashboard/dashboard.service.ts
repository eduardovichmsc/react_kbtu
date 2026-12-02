import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

/** Statistics calculated from the user's real rentals, kits and favorites. */
@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async forUser(userId: number) {
    const [rentals, kitsCount, favoritesCount, catalog] = await Promise.all([
      this.prisma.rental.findMany({
        where: { userId },
        include: { items: { include: { equipment: { select: { id: true, title: true, category: true } } } } },
      }),
      this.prisma.kit.count({ where: { userId } }),
      this.prisma.favorite.count({ where: { userId } }),
      this.prisma.equipment.groupBy({ by: ['category'], _count: { _all: true } }),
    ]);

    const paid = rentals.filter((r) => r.status !== 'cancelled');
    const totalSpent = paid.reduce((s, r) => s + r.total + r.damageFee, 0);

    const byStatus = ['booked', 'active', 'returned', 'cancelled'].map((status) => ({
      status,
      count: rentals.filter((r) => r.status === status).length,
    }));

    const categoryMap = new Map<string, { amount: number; units: number }>();
    const equipmentMap = new Map<number, { id: number; title: string; times: number }>();
    const monthMap = new Map<string, number>();
    for (const r of paid) {
      // Share the discounted total between items in proportion to their price.
      const ratio = r.subtotal ? r.total / r.subtotal : 0;
      for (const i of r.items) {
        const amount = Math.round(i.pricePerDay * i.quantity * r.days * ratio);
        const c = categoryMap.get(i.equipment.category) ?? { amount: 0, units: 0 };
        categoryMap.set(i.equipment.category, { amount: c.amount + amount, units: c.units + i.quantity });
        const e = equipmentMap.get(i.equipment.id) ?? { id: i.equipment.id, title: i.equipment.title, times: 0 };
        equipmentMap.set(i.equipment.id, { ...e, times: e.times + 1 });
      }
      const month = r.startDate.toISOString().slice(0, 7);
      monthMap.set(month, (monthMap.get(month) ?? 0) + r.total + r.damageFee);
    }

    return {
      stats: {
        totalRentals: rentals.length,
        activeRentals: rentals.filter((r) => r.status === 'booked' || r.status === 'active').length,
        totalSpent,
        averageCheck: paid.length ? Math.round(totalSpent / paid.length) : 0,
        totalDays: paid.reduce((s, r) => s + r.days, 0),
        savedOnDiscounts: paid.reduce((s, r) => s + r.discount, 0),
        kitsCount,
        favoritesCount,
      },
      byStatus,
      spendByCategory: [...categoryMap]
        .map(([category, v]) => ({ category, ...v }))
        .sort((a, b) => b.amount - a.amount),
      monthly: [...monthMap].map(([month, amount]) => ({ month, amount })).sort((a, b) => a.month.localeCompare(b.month)),
      topEquipment: [...equipmentMap.values()].sort((a, b) => b.times - a.times).slice(0, 5),
      catalogByCategory: catalog
        .map((c) => ({ category: c.category, count: c._count._all }))
        .sort((a, b) => b.count - a.count),
    };
  }
}
