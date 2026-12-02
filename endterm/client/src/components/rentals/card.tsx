import { useState } from "react";
import { Link } from "react-router";
import type { Rental } from "@/types/models";
import { days, formatDay, formatPrice } from "@/utils/format";
import { STATUS_LABELS, STATUS_STYLES } from "@/utils/labels";
import { LINKS } from "@/utils/paths";
import { cn } from "@/utils/cn";
import { EquipmentImage } from "@/components/equipment/image";
import { DatesForm, ReturnForm } from "@/components/rentals/forms";
import { Button } from "@/components/ui/button";

interface Props {
  rental: Rental;
  busy: boolean;
  onPickup: () => void;
  onCancel: () => void;
  onDelete: () => void;
  onReturn: (fee: number, notes: string) => void;
  onChangeDates: (start: string, end: string) => void;
}

export function RentalCard(props: Props) {
  const { rental, busy, onPickup, onCancel, onDelete, onReturn, onChangeDates } = props;

  const [panel, setPanel] = useState<"buttons" | "return" | "dates">("buttons");
  const isFinished = rental.status === "returned" || rental.status === "cancelled";

  return (
    <li className="rounded-3xl border border-neutral-900 bg-neutral-900/40 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium">Аренда #{rental.id}</span>
            <span className={cn("text-xs rounded-full px-2.5 py-1", STATUS_STYLES[rental.status])}>
              {STATUS_LABELS[rental.status]}
            </span>
            {rental.kit && (
              <span className="text-xs text-neutral-500">комплект «{rental.kit.name}»</span>
            )}
          </div>
          <p className="text-neutral-400 text-sm mt-1">
            {formatDay(rental.startDate)} — {formatDay(rental.endDate)} · {days(rental.days)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-medium">{formatPrice(rental.total + rental.damageFee)}</p>
          <p className="text-xs text-neutral-500">
            {rental.discount > 0 && <>скидка {formatPrice(rental.discount)} · </>}
            залог {formatPrice(rental.deposit)}
            {rental.damageFee > 0 && (
              <span className="text-red-300"> · штраф {formatPrice(rental.damageFee)}</span>
            )}
          </p>
        </div>
      </div>

      <ul className="flex flex-wrap gap-2">
        {rental.items.map((item) => (
          <li key={item.id}>
            <Link
              to={LINKS.equipmentDetails(item.equipment.id)}
              className="flex items-center gap-2 rounded-full border border-neutral-800 pl-1 pr-3 py-1 text-sm hover:border-neutral-600"
            >
              <span className="relative size-7 rounded-full bg-neutral-950 overflow-hidden">
                <EquipmentImage src={item.equipment.image} alt="" className="p-0.5" />
              </span>
              <span className="max-w-48 truncate">{item.equipment.title}</span>
              {item.quantity > 1 && <span className="text-neutral-500">×{item.quantity}</span>}
            </Link>
          </li>
        ))}
      </ul>

      {rental.notes && (
        <p className="text-sm text-neutral-400 whitespace-pre-line">{rental.notes}</p>
      )}

      {panel === "return" && (
        <ReturnForm
          rental={rental}
          onSubmit={(fee, notes) => {
            onReturn(fee, notes);
            setPanel("buttons");
          }}
          onCancel={() => setPanel("buttons")}
        />
      )}

      {panel === "dates" && (
        <DatesForm
          rental={rental}
          onSubmit={(start, end) => {
            onChangeDates(start, end);
            setPanel("buttons");
          }}
          onCancel={() => setPanel("buttons")}
        />
      )}

      {panel === "buttons" && (
        <div className="flex flex-wrap gap-2">
          {rental.status === "booked" && (
            <>
              <Button size="sm" onClick={onPickup} loading={busy}>
                Отметить выдачу
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setPanel("dates")}>
                Изменить даты
              </Button>
              <Button size="sm" variant="ghost" onClick={onCancel} disabled={busy}>
                Отменить бронь
              </Button>
            </>
          )}
          {rental.status === "active" && (
            <Button size="sm" onClick={() => setPanel("return")} loading={busy}>
              Оформить возврат
            </Button>
          )}
          {isFinished && (
            <Button size="sm" variant="ghost" onClick={onDelete} loading={busy}>
              Удалить из истории
            </Button>
          )}
        </div>
      )}
    </li>
  );
}
