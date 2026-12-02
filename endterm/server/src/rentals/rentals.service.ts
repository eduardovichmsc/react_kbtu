import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Equipment, Rental, RentalItem } from '@prisma/client';
import { toEquipmentDto } from '../equipment/equipment.mapper.js';
import { EquipmentService } from '../equipment/equipment.service.js';
import { KitsService } from '../kits/kits.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DAY_MS, MAX_RENTAL_DAYS, parseDay, quote, rentalDays } from './pricing.js';
import type { CreateRentalDto, RentalsQueryDto, ReturnRentalDto, UpdateRentalDto } from './rentals.dto.js';

type Line = { equipmentId: number; quantity: number };
type RentalFull = Rental & { items: (RentalItem & { equipment: Equipment })[]; kit: { id: number; name: string } | null };

const include = {
  items: { include: { equipment: true } },
  kit: { select: { id: true, name: true } },
};

/**
 * Business feature connecting Equipment (primary) and Kits (secondary):
 * book a kit or items for dates -> availability check against overlapping bookings ->
 * price with discounts -> status flow booked → active → returned (or cancelled).
 */
@Injectable()
export class RentalsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly equipment: EquipmentService,
    private readonly kits: KitsService,
  ) {}

  async list(userId: number, q: RentalsQueryDto) {
    const rentals = await this.prisma.rental.findMany({
      where: { userId, ...(q.status ? { status: q.status } : {}) },
      include,
      orderBy: { createdAt: 'desc' },
    });
    return rentals.map(toRentalDto);
  }

  async findOne(userId: number, id: number) {
    return toRentalDto(await this.getOwned(userId, id));
  }

  /** Price + availability preview, nothing is saved. */
  async quote(userId: number, dto: CreateRentalDto) {
    const { lines, isKit } = await this.resolveLines(userId, dto);
    const { start, end, days } = this.validateDates(dto.startDate, dto.endDate);
    const priced = await this.checkAvailability(lines, start, end);
    return { ...quote(priced, days, isKit), conflicts: priced.filter((p) => p.available < p.quantity) };
  }

  async create(userId: number, dto: CreateRentalDto) {
    const { lines, isKit, kitId } = await this.resolveLines(userId, dto);
    const { start, end, days } = this.validateDates(dto.startDate, dto.endDate);

    const priced = await this.checkAvailability(lines, start, end);
    this.throwOnConflicts(priced);
    const price = quote(priced, days, isKit);

    // Rental + popularity counters are written atomically.
    const [rental] = await this.prisma.$transaction([
      this.prisma.rental.create({
        data: {
          userId,
          kitId,
          startDate: start,
          endDate: end,
          days,
          subtotal: price.subtotal,
          discount: price.discount,
          total: price.total,
          deposit: price.deposit,
          notes: dto.notes?.trim() ?? '',
          items: {
            create: priced.map((p) => ({ equipmentId: p.equipmentId, quantity: p.quantity, pricePerDay: p.pricePerDay })),
          },
        },
        include,
      }),
      ...priced.map((p) =>
        this.prisma.equipment.update({ where: { id: p.equipmentId }, data: { rentCount: { increment: 1 } } }),
      ),
    ]);
    return toRentalDto(rental as RentalFull);
  }

  /** Change dates or notes of a booking that hasn't been picked up yet. */
  async update(userId: number, id: number, dto: UpdateRentalDto) {
    const rental = await this.getOwned(userId, id);
    if (rental.status !== 'booked') throw new BadRequestException('Изменить можно только бронь до выдачи');
    const { start, end, days } = this.validateDates(
      dto.startDate ?? rental.startDate.toISOString(),
      dto.endDate ?? rental.endDate.toISOString(),
    );
    const lines = rental.items.map((i) => ({ equipmentId: i.equipmentId, quantity: i.quantity }));
    const priced = await this.checkAvailability(lines, start, end, rental.id);
    this.throwOnConflicts(priced);
    // Keep the prices locked at booking time.
    const locked = priced.map((p) => ({ ...p, pricePerDay: rental.items.find((i) => i.equipmentId === p.equipmentId)!.pricePerDay }));
    const price = quote(locked, days, rental.kitId !== null);
    const updated = await this.prisma.rental.update({
      where: { id },
      data: {
        startDate: start,
        endDate: end,
        days,
        subtotal: price.subtotal,
        discount: price.discount,
        total: price.total,
        notes: dto.notes?.trim() ?? rental.notes,
      },
      include,
    });
    return toRentalDto(updated);
  }

  async pickup(userId: number, id: number) {
    return this.transition(userId, id, 'booked', 'active');
  }

  async cancel(userId: number, id: number) {
    return this.transition(userId, id, 'booked', 'cancelled');
  }

  async returnRental(userId: number, id: number, dto: ReturnRentalDto) {
    const rental = await this.getOwned(userId, id);
    if (rental.status !== 'active') throw new BadRequestException('Вернуть можно только выданную аренду');
    const damageFee = dto.damageFee ?? 0;
    if (damageFee > rental.deposit) throw new BadRequestException('Штраф не может превышать залог');
    const updated = await this.prisma.rental.update({
      where: { id },
      data: {
        status: 'returned',
        damageFee,
        notes: dto.notes ? `${rental.notes}\nВозврат: ${dto.notes}`.trim() : rental.notes,
      },
      include,
    });
    return toRentalDto(updated);
  }

  /** Only finished or cancelled rentals can be removed from history. */
  async remove(userId: number, id: number) {
    const rental = await this.getOwned(userId, id);
    if (!['cancelled', 'returned'].includes(rental.status)) {
      throw new BadRequestException('Удалить можно только завершённую или отменённую аренду');
    }
    await this.prisma.rental.delete({ where: { id } });
    return { id };
  }

  private async transition(userId: number, id: number, from: string, to: string) {
    const rental = await this.getOwned(userId, id);
    if (rental.status !== from) throw new BadRequestException(`Недопустимый переход: ${rental.status} → ${to}`);
    return toRentalDto(await this.prisma.rental.update({ where: { id }, data: { status: to }, include }));
  }

  private async getOwned(userId: number, id: number): Promise<RentalFull> {
    const rental = await this.prisma.rental.findFirst({ where: { id, userId }, include });
    if (!rental) throw new NotFoundException(`Аренда #${id} не найдена`);
    return rental;
  }

  private async resolveLines(userId: number, dto: CreateRentalDto) {
    if (dto.kitId) {
      const kit = await this.kits.getOwned(userId, dto.kitId);
      if (!kit.items.length) throw new BadRequestException('Комплект пуст');
      return { lines: kit.items.map((i) => ({ equipmentId: i.equipmentId, quantity: i.quantity })), isKit: true, kitId: kit.id };
    }
    if (!dto.items?.length) throw new BadRequestException('Выберите комплект или оборудование');
    const merged = new Map<number, number>();
    for (const i of dto.items) merged.set(i.equipmentId, (merged.get(i.equipmentId) ?? 0) + i.quantity);
    return { lines: [...merged].map(([equipmentId, quantity]) => ({ equipmentId, quantity })), isKit: false, kitId: null };
  }

  private validateDates(startDate: string, endDate: string) {
    const start = parseDay(startDate);
    const end = parseDay(endDate);
    const yesterday = new Date(parseDay(new Date()).getTime() - DAY_MS); // tolerance for time zones
    if (start < yesterday) throw new BadRequestException('Дата начала не может быть в прошлом');
    if (end < start) throw new BadRequestException('Дата окончания раньше даты начала');
    const days = rentalDays(start, end);
    if (days > MAX_RENTAL_DAYS) throw new BadRequestException(`Максимальный срок аренды — ${MAX_RENTAL_DAYS} дней`);
    return { start, end, days };
  }

  private async checkAvailability(lines: Line[], start: Date, end: Date, excludeRentalId?: number) {
    const ids = lines.map((l) => l.equipmentId);
    const [items, booked] = await Promise.all([
      this.prisma.equipment.findMany({ where: { id: { in: ids } } }),
      this.equipment.bookedUnits(ids, start, end, excludeRentalId),
    ]);
    return lines.map((l) => {
      const item = items.find((i) => i.id === l.equipmentId);
      if (!item) throw new NotFoundException(`Оборудование #${l.equipmentId} не найдено`);
      return {
        equipmentId: item.id,
        title: item.title,
        quantity: l.quantity,
        pricePerDay: item.pricePerDay,
        deposit: item.deposit,
        available: Math.max(0, item.stock - (booked.get(item.id) ?? 0)),
      };
    });
  }

  private throwOnConflicts(priced: { title: string; quantity: number; available: number }[]) {
    const conflicts = priced.filter((p) => p.available < p.quantity);
    if (conflicts.length) {
      throw new ConflictException(
        `Недоступно на эти даты: ${conflicts.map((c) => `${c.title} (свободно ${c.available} из ${c.quantity})`).join(', ')}`,
      );
    }
  }
}

export function toRentalDto(r: RentalFull) {
  return {
    id: r.id,
    kit: r.kit,
    startDate: r.startDate,
    endDate: r.endDate,
    days: r.days,
    status: r.status,
    subtotal: r.subtotal,
    discount: r.discount,
    total: r.total,
    deposit: r.deposit,
    damageFee: r.damageFee,
    notes: r.notes,
    createdAt: r.createdAt,
    items: r.items.map((i) => ({ id: i.id, quantity: i.quantity, pricePerDay: i.pricePerDay, equipment: toEquipmentDto(i.equipment) })),
  };
}
