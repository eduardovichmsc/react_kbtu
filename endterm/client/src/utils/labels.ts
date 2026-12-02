import type { Category, Condition, KitPurpose, RentalStatus } from "@/types/models";

export const CATEGORY_LABELS: Record<Category, string> = {
  cameras: "Камеры",
  lenses: "Объективы",
  light: "Свет",
  sound: "Звук",
  drones: "Дроны",
  stabilizers: "Стабилизаторы",
  stands: "Стойки и штативы",
  softboxes: "Софтбоксы",
  displays: "Мониторы и передатчики",
  filters: "Фильтры",
  cages: "Клетки и крепления",
  batteries: "Питание",
  data_cards: "Карты памяти",
  cables: "Кабели",
  misc: "Разное",
};

export const CONDITION_LABELS: Record<Condition, string> = {
  new: "Новое",
  excellent: "Отличное",
  good: "Хорошее",
};

export const PURPOSE_LABELS: Record<KitPurpose, string> = {
  interview: "Интервью",
  wedding: "Свадьба",
  music_video: "Клип",
  commercial: "Реклама",
  vlog: "Влог",
  documentary: "Документалка",
  photo: "Фотосессия",
  other: "Другое",
};

export const STATUS_LABELS: Record<RentalStatus, string> = {
  booked: "Забронировано",
  active: "На руках",
  returned: "Возвращено",
  cancelled: "Отменено",
};

export const STATUS_STYLES: Record<RentalStatus, string> = {
  booked: "bg-sky-500/15 text-sky-300",
  active: "bg-accent-soft text-accent",
  returned: "bg-emerald-500/15 text-emerald-300",
  cancelled: "bg-neutral-700/40 text-neutral-400",
};

export const SORT_LABELS: Record<string, string> = {
  popular: "Популярности",
  price: "Цене",
  rating: "Рейтингу",
  title: "Названию",
  newest: "Новизне",
};

export const categoryLabel = (c: string) => CATEGORY_LABELS[c as Category] ?? c;
