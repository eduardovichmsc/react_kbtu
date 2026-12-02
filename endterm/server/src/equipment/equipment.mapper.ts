import type { Equipment } from '@prisma/client';

export type EquipmentDto = Omit<Equipment, 'searchText' | 'included'> & { included: string[] };

/** Strips internal columns and parses JSON fields before sending to the client. */
export function toEquipmentDto({ searchText: _, included, ...rest }: Equipment): EquipmentDto {
  let list: string[] = [];
  try {
    list = JSON.parse(included) as string[];
  } catch {
    list = [];
  }
  return { ...rest, included: list };
}
