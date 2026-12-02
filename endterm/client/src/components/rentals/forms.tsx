import { useState, type FormEvent } from "react";
import type { Rental } from "@/types/models";
import { getDate, validateDates } from "@/services/rentals.service";
import { isoDay } from "@/utils/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

interface ReturnFormProps {
  rental: Rental;
  onSubmit: (fee: number, notes: string) => void;
  onCancel: () => void;
}

export function ReturnForm({ rental, onSubmit, onCancel }: ReturnFormProps) {
  const [fee, setFee] = useState("0");
  const [notes, setNotes] = useState("");

  let error: string | null = null;
  if (!Number.isInteger(Number(fee)) || Number(fee) < 0) error = "Введите сумму ≥ 0";
  else if (Number(fee) > rental.deposit) error = "Не больше залога";

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!error) onSubmit(Number(fee), notes);
  }

  return (
    <form
      className="grid sm:grid-cols-[160px_1fr_auto] gap-3 items-start border-t border-neutral-800 pt-4"
      onSubmit={handleSubmit}
      noValidate
    >
      <Input
        label="Штраф за повреждения, ₸"
        type="number"
        min={0}
        max={rental.deposit}
        value={fee}
        onChange={(e) => setFee(e.target.value)}
        error={error}
      />
      <Input
        label="Комментарий к возврату"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        maxLength={200}
        placeholder="Всё в порядке"
      />
      <div className="flex gap-2 sm:pt-7">
        <Button type="submit" size="sm" disabled={error !== null}>
          Подтвердить
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>
          Отмена
        </Button>
      </div>
    </form>
  );
}

interface DatesFormProps {
  rental: Rental;
  onSubmit: (start: string, end: string) => void;
  onCancel: () => void;
}

export function DatesForm({ rental, onSubmit, onCancel }: DatesFormProps) {
  const [start, setStart] = useState(isoDay(rental.startDate));
  const [end, setEnd] = useState(isoDay(rental.endDate));
  const error = validateDates(start, end);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!error) onSubmit(start, end);
  }

  return (
    <form
      className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-start border-t border-neutral-800 pt-4"
      onSubmit={handleSubmit}
      noValidate
    >
      <Input
        label="С"
        type="date"
        min={getDate()}
        value={start}
        onChange={(e) => setStart(e.target.value)}
      />
      <Input
        label="По"
        type="date"
        min={start}
        value={end}
        onChange={(e) => setEnd(e.target.value)}
        error={error}
      />
      <div className="flex gap-2 sm:pt-7">
        <Button type="submit" size="sm" disabled={error !== null}>
          Сохранить
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>
          Отмена
        </Button>
      </div>
    </form>
  );
}
