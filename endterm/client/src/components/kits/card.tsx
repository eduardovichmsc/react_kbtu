import { useState } from "react";
import { Link } from "react-router";
import type { Kit } from "@/types/models";
import { formatPrice, plural } from "@/utils/format";
import { PURPOSE_LABELS } from "@/utils/labels";
import { LINKS } from "@/utils/paths";
import { BookingPanel } from "@/components/rentals/booking-panel";
import { EquipmentImage } from "@/components/equipment/image";
import { Button } from "@/components/ui/button";

interface Props {
  kit: Kit;
  deleting: boolean;
  onDelete: () => void;
}

export function KitCard({ kit, deleting, onDelete }: Props) {
  const [mode, setMode] = useState<"idle" | "book" | "confirm">("idle");

  return (
    <article className="rounded-3xl border border-neutral-900 bg-neutral-900/40 p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="text-xs rounded-full bg-accent-soft text-accent px-2.5 py-1">
            {PURPOSE_LABELS[kit.purpose]}
          </span>
          <h2 className="text-xl font-medium mt-3 truncate">{kit.name}</h2>
          {kit.description && (
            <p className="text-sm text-neutral-400 mt-1 line-clamp-2">{kit.description}</p>
          )}
        </div>
        <div className="text-right shrink-0">
          <p className="text-lg font-medium">{formatPrice(kit.pricePerDay)}</p>
          <p className="text-xs text-neutral-500">в сутки</p>
        </div>
      </div>

      <ul className="space-y-2">
        {kit.items.slice(0, 4).map((item) => (
          <li key={item.id} className="flex items-center gap-3 text-sm">
            <div className="relative size-10 shrink-0 rounded-lg bg-neutral-950 border border-neutral-800">
              <EquipmentImage src={item.equipment.image} alt="" className="p-1" />
            </div>
            <Link
              to={LINKS.equipmentDetails(item.equipment.id)}
              className="flex-1 min-w-0 truncate hover:text-accent"
            >
              {item.equipment.title}
            </Link>
            <span className="text-neutral-500">×{item.quantity}</span>
          </li>
        ))}
        {kit.items.length > 4 && (
          <li className="text-sm text-neutral-500">и ещё {kit.items.length - 4}…</li>
        )}
      </ul>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
        <span>{plural(kit.itemCount, ["единица", "единицы", "единиц"])}</span>
        <span>Залог {formatPrice(kit.deposit)}</span>
        <span>Бронирований: {kit.rentalsCount}</span>
      </div>

      {mode === "idle" && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setMode("book")}>
            Забронировать
          </Button>
          <Link
            to={LINKS.kitEdit(kit.id)}
            className="inline-flex h-9 items-center px-3 rounded-full text-sm border border-neutral-800 hover:border-neutral-600"
          >
            Изменить
          </Link>
          <Button variant="ghost" size="sm" onClick={() => setMode("confirm")}>
            Удалить
          </Button>
        </div>
      )}

      {mode === "book" && (
        <div className="border-t border-neutral-800 pt-5 space-y-3">
          <BookingPanel kitId={kit.id} title="Бронирование комплекта" />
          <Button variant="ghost" size="sm" onClick={() => setMode("idle")}>
            Закрыть
          </Button>
        </div>
      )}

      {mode === "confirm" && (
        <div className="border-t border-neutral-800 pt-5 flex flex-wrap items-center gap-3">
          <p className="text-sm text-neutral-300 flex-1">
            Удалить «{kit.name}»? История аренд сохранится.
          </p>
          <Button variant="danger" size="sm" onClick={onDelete} loading={deleting}>
            Удалить
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setMode("idle")}>
            Отмена
          </Button>
        </div>
      )}
    </article>
  );
}
