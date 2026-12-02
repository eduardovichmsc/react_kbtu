import type { Kit, KitInput } from "@/types/models";
import { request } from "./api";

export const kitsService = {
  create: (input: KitInput) => request<Kit>("/kits", { method: "POST", body: input }),

  update: (id: number, input: Partial<KitInput>) =>
    request<Kit>(`/kits/${id}`, { method: "PATCH", body: input }),

  remove: (id: number) => request(`/kits/${id}`, { method: "DELETE" }),
};

export interface KitErrors {
  name?: string;
  description?: string;
  items?: string;
}

export function validateKit(input: KitInput) {
  const errors: KitErrors = {};
  const name = input.name.trim();

  if (name.length < 2 || name.length > 60) errors.name = "Название: от 2 до 60 символов";
  if (input.description.length > 500) errors.description = "Описание: не больше 500 символов";
  if (input.items.length === 0) errors.items = "Добавьте хотя бы одну позицию";
  if (input.items.length > 20) errors.items = "Не больше 20 позиций";

  return errors;
}
