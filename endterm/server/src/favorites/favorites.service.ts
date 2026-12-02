import { Injectable, NotFoundException } from '@nestjs/common';
import { toEquipmentDto } from '../equipment/equipment.mapper.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: number) {
    const rows = await this.prisma.favorite.findMany({
      where: { userId },
      include: { equipment: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => ({ createdAt: r.createdAt, equipment: toEquipmentDto(r.equipment) }));
  }

  async add(userId: number, equipmentId: number) {
    const exists = await this.prisma.equipment.findUnique({ where: { id: equipmentId }, select: { id: true } });
    if (!exists) throw new NotFoundException(`Оборудование #${equipmentId} не найдено`);
    await this.prisma.favorite.upsert({
      where: { userId_equipmentId: { userId, equipmentId } },
      create: { userId, equipmentId },
      update: {},
    });
    return { equipmentId };
  }

  async remove(userId: number, equipmentId: number) {
    await this.prisma.favorite.deleteMany({ where: { userId, equipmentId } });
    return { equipmentId };
  }

  /** Moves favorites a guest saved locally into the account after login. */
  async merge(userId: number, ids: number[]) {
    const valid = await this.prisma.equipment.findMany({ where: { id: { in: ids } }, select: { id: true } });
    for (const { id } of valid) {
      await this.prisma.favorite.upsert({
        where: { userId_equipmentId: { userId, equipmentId: id } },
        create: { userId, equipmentId: id },
        update: {},
      });
    }
    return this.list(userId);
  }
}
