import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AvailabilityQueryDto, EquipmentQueryDto } from './equipment.dto.js';
import { toEquipmentDto } from './equipment.mapper.js';
import { parseDay } from '../rentals/pricing.js';

/** Rental statuses that hold a unit for their date range. */
export const BLOCKING_STATUSES = ['booked', 'active'];

@Injectable()
export class EquipmentService {
  constructor(private readonly prisma: PrismaService) {}

  async list(q: EquipmentQueryDto) {
    const where: Prisma.EquipmentWhereInput = {};
    const search = q.q?.trim().toLowerCase();
    if (search) {
      // Every word must match (title, brand or category keywords).
      where.AND = search.split(/\s+/).map((word) => ({ searchText: { contains: word } }));
    }
    if (q.category?.length) where.category = { in: q.category };
    if (q.brand?.length) where.brand = { in: q.brand };
    if (q.mount?.length) where.mount = { in: q.mount };
    if (q.condition?.length) where.condition = { in: q.condition };
    if (q.city) where.city = q.city;
    if (q.minRating) where.rating = { gte: q.minRating };
    if (q.multiStock) where.stock = { gt: 1 };
    if (q.minPrice !== undefined || q.maxPrice !== undefined) {
      where.pricePerDay = { gte: q.minPrice, lte: q.maxPrice };
    }

    const sortColumn = {
      popular: 'rentCount',
      price: 'pricePerDay',
      rating: 'rating',
      title: 'title',
      newest: 'createdAt',
    }[q.sort] as keyof Prisma.EquipmentOrderByWithRelationInput;

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.equipment.count({ where }),
      this.prisma.equipment.findMany({
        where,
        orderBy: [{ [sortColumn]: q.order }, { id: 'asc' }],
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
    ]);

    return {
      data: rows.map(toEquipmentDto),
      meta: { page: q.page, limit: q.limit, total, totalPages: Math.max(1, Math.ceil(total / q.limit)) },
    };
  }

  async findOne(id: number) {
    const item = await this.prisma.equipment.findUnique({ where: { id } });
    if (!item) throw new NotFoundException(`Оборудование #${id} не найдено`);
    const similar = await this.prisma.equipment.findMany({
      where: { category: item.category, id: { not: id } },
      orderBy: { rentCount: 'desc' },
      take: 4,
    });
    return { ...toEquipmentDto(item), similar: similar.map(toEquipmentDto) };
  }

  /** Values for the filter panel, with counts. */
  async filters() {
    const [categories, brands, mounts, price] = await Promise.all([
      this.prisma.equipment.groupBy({ by: ['category'], _count: { _all: true } }),
      this.prisma.equipment.groupBy({ by: ['brand'], _count: { _all: true }, orderBy: { brand: 'asc' } }),
      this.prisma.equipment.groupBy({ by: ['mount'], _count: { _all: true }, where: { mount: { not: null } } }),
      this.prisma.equipment.aggregate({ _min: { pricePerDay: true }, _max: { pricePerDay: true } }),
    ]);
    return {
      categories: categories.map((c) => ({ value: c.category, count: c._count._all })),
      brands: brands.map((b) => ({ value: b.brand, count: b._count._all })),
      mounts: mounts.map((m) => ({ value: m.mount!, count: m._count._all })),
      cities: ['almaty', 'astana'],
      conditions: ['new', 'excellent', 'good'],
      price: { min: price._min.pricePerDay ?? 0, max: price._max.pricePerDay ?? 0 },
    };
  }

  /** How many units are free for the whole [from, to] range. */
  async availability(id: number, { from, to }: AvailabilityQueryDto) {
    const start = parseDay(from);
    const end = parseDay(to);
    if (end < start) throw new BadRequestException('Дата окончания раньше даты начала');
    const item = await this.prisma.equipment.findUnique({ where: { id } });
    if (!item) throw new NotFoundException(`Оборудование #${id} не найдено`);
    const booked = await this.bookedUnits([id], start, end);
    const reserved = booked.get(id) ?? 0;
    return { equipmentId: id, stock: item.stock, reserved, available: Math.max(0, item.stock - reserved) };
  }

  /**
   * Units of each equipment held by overlapping bookings.
   * Two ranges overlap when startA <= endB and endA >= startB.
   */
  async bookedUnits(ids: number[], start: Date, end: Date, excludeRentalId?: number) {
    const rows = await this.prisma.rentalItem.groupBy({
      by: ['equipmentId'],
      _sum: { quantity: true },
      where: {
        equipmentId: { in: ids },
        rental: {
          status: { in: BLOCKING_STATUSES },
          startDate: { lte: end },
          endDate: { gte: start },
          ...(excludeRentalId ? { id: { not: excludeRentalId } } : {}),
        },
      },
    });
    return new Map(rows.map((r) => [r.equipmentId, r._sum.quantity ?? 0]));
  }
}
