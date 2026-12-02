import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Equipment, Kit, KitItem } from '@prisma/client';
import { toEquipmentDto } from '../equipment/equipment.mapper.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateKitDto, KitItemDto, UpdateKitDto } from './kits.dto.js';

type KitWithItems = Kit & { items: (KitItem & { equipment: Equipment })[]; _count?: { rentals: number } };

const include = {
  items: { include: { equipment: true }, orderBy: { id: 'asc' as const } },
  _count: { select: { rentals: true } },
};

@Injectable()
export class KitsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: number) {
    const kits = await this.prisma.kit.findMany({ where: { userId }, include, orderBy: { updatedAt: 'desc' } });
    return kits.map(toKitDto);
  }

  async findOne(userId: number, id: number) {
    return toKitDto(await this.getOwned(userId, id));
  }

  async create(userId: number, dto: CreateKitDto) {
    const items = await this.validateItems(dto.items);
    const kit = await this.prisma.kit.create({
      data: {
        userId,
        name: dto.name.trim(),
        description: dto.description?.trim() ?? '',
        purpose: dto.purpose,
        items: { create: items },
      },
      include,
    });
    return toKitDto(kit);
  }

  async update(userId: number, id: number, dto: UpdateKitDto) {
    await this.getOwned(userId, id);
    const items = dto.items ? await this.validateItems(dto.items) : undefined;
    const kit = await this.prisma.kit.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        description: dto.description?.trim(),
        purpose: dto.purpose,
        // Replacing the item list is simpler and safer than diffing it.
        ...(items ? { items: { deleteMany: {}, create: items } } : {}),
      },
      include,
    });
    return toKitDto(kit);
  }

  async remove(userId: number, id: number) {
    await this.getOwned(userId, id);
    await this.prisma.kit.delete({ where: { id } });
    return { id };
  }

  /** Throws 404 for kits that don't exist or belong to someone else. */
  async getOwned(userId: number, id: number): Promise<KitWithItems> {
    const kit = await this.prisma.kit.findFirst({ where: { id, userId }, include });
    if (!kit) throw new NotFoundException(`Комплект #${id} не найден`);
    return kit;
  }

  /** Merges duplicates and checks that every equipment id exists. */
  private async validateItems(items: KitItemDto[]) {
    const merged = new Map<number, number>();
    for (const i of items) merged.set(i.equipmentId, Math.min(5, (merged.get(i.equipmentId) ?? 0) + i.quantity));
    const found = await this.prisma.equipment.findMany({ where: { id: { in: [...merged.keys()] } }, select: { id: true } });
    if (found.length !== merged.size) throw new BadRequestException('Часть оборудования не найдена');
    return [...merged].map(([equipmentId, quantity]) => ({ equipmentId, quantity }));
  }
}

export function toKitDto(kit: KitWithItems) {
  const items = kit.items.map((i) => ({ id: i.id, quantity: i.quantity, equipment: toEquipmentDto(i.equipment) }));
  return {
    id: kit.id,
    name: kit.name,
    description: kit.description,
    purpose: kit.purpose,
    createdAt: kit.createdAt,
    updatedAt: kit.updatedAt,
    items,
    itemCount: items.reduce((s, i) => s + i.quantity, 0),
    pricePerDay: items.reduce((s, i) => s + i.equipment.pricePerDay * i.quantity, 0),
    deposit: items.reduce((s, i) => s + i.equipment.deposit * i.quantity, 0),
    rentalsCount: kit._count?.rentals ?? 0,
  };
}
