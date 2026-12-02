import { Link, useSearchParams } from "react-router";
import { useRentals } from "@/hooks/use-rentals";
import { RentalCard } from "@/components/rentals/card";
import { PageLoader } from "@/components/ui/spinner";
import { Alert, EmptyState, ErrorState } from "@/components/ui/states";
import { STATUS_LABELS } from "@/utils/labels";
import { LINKS } from "@/utils/paths";
import { cn } from "@/utils/cn";

const TABS = [
  { value: "", label: "Все" },
  { value: "booked", label: STATUS_LABELS.booked },
  { value: "active", label: STATUS_LABELS.active },
  { value: "returned", label: STATUS_LABELS.returned },
  { value: "cancelled", label: STATUS_LABELS.cancelled },
];

export default function RentalsPage() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.value === params.get("status")) ?? TABS[0];

  const {
    rentals,
    loading,
    error,
    reload,
    busyId,
    message,
    pickup,
    cancel,
    remove,
    changeDates,
    returnRental,
  } = useRentals(tab.value);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-medium">Мои аренды</h1>
        <p className="text-neutral-400 mt-1">
          Бронь - выдача - возврат. Изменить даты или отменить можно до выдачи.
        </p>
      </div>

      <div className="flex gap-2 flex-wrap" role="tablist" aria-label="Статус">
        {TABS.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={t === tab}
            onClick={() => setParams(t.value ? { status: t.value } : {})}
            className={cn(
              "h-9 px-4 rounded-full text-sm border cursor-pointer transition-colors",
              t === tab
                ? "bg-white text-neutral-950 border-white"
                : "border-neutral-800 text-neutral-300 hover:border-neutral-600",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {message && <Alert kind={message.kind}>{message.text}</Alert>}

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading ? (
        <PageLoader />
      ) : rentals.length === 0 ? (
        <EmptyState
          title={
            tab.value
              ? `Нет аренд со статусом «${tab.label}»`
              : "Аренд пока нет"
          }
          text="Забронируйте технику на странице товара или целый комплект."
          action={
            <Link to={LINKS.equipment} className="text-accent">
              Перейти в каталог
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {rentals.map((rental) => (
            <RentalCard
              key={rental.id}
              rental={rental}
              busy={busyId === rental.id}
              onPickup={() => pickup(rental.id)}
              onCancel={() => cancel(rental.id)}
              onDelete={() => remove(rental.id)}
              onReturn={(fee, notes) => returnRental(rental.id, fee, notes)}
              onChangeDates={(start, end) => changeDates(rental.id, start, end)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
