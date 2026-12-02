import { useState } from "react";
import type { Kit } from "@/types/models";
import { kitsService } from "@/services/kits.service";
import { useFetch } from "./use-fetch";

export function useKits() {
  const { data, loading, error, reload } = useFetch<Kit[]>("/kits");
  const [saving, setSaving] = useState(false);

  async function remove(id: number) {
    setSaving(true);
    try {
      await kitsService.remove(id);
      reload();
    } finally {
      setSaving(false);
    }
  }

  async function addItem(kit: Kit, equipmentId: number) {
    const items = kit.items.map((item) => ({
      equipmentId: item.equipment.id,
      quantity: item.quantity,
    }));

    const existing = items.find((item) => item.equipmentId === equipmentId);
    if (existing) existing.quantity = Math.min(5, existing.quantity + 1);
    else items.push({ equipmentId, quantity: 1 });

    setSaving(true);
    try {
      await kitsService.update(kit.id, { items });
      reload();
    } finally {
      setSaving(false);
    }
  }

  return { kits: data ?? [], loading: loading && !data, error, saving, reload, remove, addItem };
}
