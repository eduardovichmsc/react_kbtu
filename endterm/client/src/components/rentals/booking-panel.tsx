import type { FormEvent } from "react";
import { Link } from "react-router";
import type { RentalQuote } from "@/types/models";
import { useBooking, type BookingTarget } from "@/hooks/use-booking";
import { getDate } from "@/services/rentals.service";
import { days, formatDay, formatPrice } from "@/utils/format";
import { LINKS } from "@/utils/paths";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Alert } from "@/components/ui/states";
import { Spinner } from "@/components/ui/spinner";

interface Props extends BookingTarget {
  title?: string;
}

export function BookingPanel({ title, ...target }: Props) {
  const booking = useBooking(target);
  const { startDate, endDate, dateError, quote, quoteError, created } = booking;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    booking.submit();
  }

  if (created) {
    return (
      <div className="space-y-4">
        <Alert kind="success">
          Бронь #{created.id} оформлена: {formatDay(created.startDate)} —{" "}
          {formatDay(created.endDate)}, итого {formatPrice(created.total)}.
        </Alert>
        <div className="flex gap-2 flex-wrap">
          <Link
            to={LINKS.rentals}
            className="inline-flex h-11 items-center px-5 rounded-full bg-accent text-neutral-950 font-medium"
          >
            Мои аренды
          </Link>
          <Button variant="secondary" onClick={booking.reset}>
            Забронировать ещё
          </Button>
        </div>
      </div>
    );
  }

  const conflicts = dateError ? [] : (quote?.conflicts ?? []);
  const canSubmit = !dateError && quote !== null && conflicts.length === 0;

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      {title && <h3 className="font-medium">{title}</h3>}

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="С"
          type="date"
          min={getDate()}
          value={startDate}
          onChange={(e) => booking.setStartDate(e.target.value)}
        />
        <Input
          label="По"
          type="date"
          min={startDate || getDate()}
          value={endDate}
          onChange={(e) => booking.setEndDate(e.target.value)}
        />
      </div>
      {dateError && (
        <p className="text-sm text-red-400" role="alert">
          {dateError}
        </p>
      )}

      <div
        className="rounded-xl bg-neutral-950/60 border border-neutral-800 p-4 text-sm space-y-2 min-h-28"
        aria-live="polite"
      >
        {dateError ? (
          <p className="text-neutral-500">Выберите корректные даты, чтобы увидеть стоимость.</p>
        ) : quoteError ? (
          <p className="text-red-400">{quoteError}</p>
        ) : quote ? (
          <QuoteRows quote={quote} />
        ) : (
          <div className="flex items-center gap-2 text-neutral-400">
            <Spinner className="size-4" /> Считаем стоимость…
          </div>
        )}
      </div>

      {conflicts.length > 0 && (
        <Alert kind="error">
          Занято на эти даты:{" "}
          {conflicts.map((c) => `${c.title} (свободно ${c.available} из ${c.quantity})`).join(", ")}
          . Выберите другие даты.
        </Alert>
      )}

      <Input
        label="Комментарий"
        placeholder="Например: заберу в 10:00"
        value={booking.notes}
        onChange={(e) => booking.setNotes(e.target.value)}
        maxLength={300}
      />

      {booking.submitError && <Alert kind="error">{booking.submitError}</Alert>}

      <Button type="submit" className="w-full" loading={booking.submitting} disabled={!canSubmit}>
        Забронировать
      </Button>
    </form>
  );
}

function QuoteRows({ quote }: { quote: RentalQuote }) {
  return (
    <>
      <Row
        label={`${formatPrice(quote.perDay)} × ${days(quote.days)}`}
        value={formatPrice(quote.subtotal)}
      />
      {quote.discount > 0 && (
        <Row
          label={`Скидка ${Math.round(quote.discountRate * 100)}%`}
          value={`−${formatPrice(quote.discount)}`}
          className="text-emerald-300"
        />
      )}
      <Row
        label="Итого"
        value={formatPrice(quote.total)}
        className="text-base font-medium text-white pt-1 border-t border-neutral-800"
      />
      <Row
        label="Залог (возвращается)"
        value={formatPrice(quote.deposit)}
        className="text-neutral-500"
      />
      {quote.discount === 0 && (
        <p className="text-xs text-neutral-500">От 3 дней −10%, от 7 дней −20%, комплект +5%.</p>
      )}
    </>
  );
}

interface RowProps {
  label: string;
  value: string;
  className?: string;
}

function Row({ label, value, className = "" }: RowProps) {
  return (
    <div className={`flex justify-between gap-3 text-neutral-300 ${className}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
