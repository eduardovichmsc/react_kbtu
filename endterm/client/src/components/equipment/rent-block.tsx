import { useState } from "react";
import { Link, useLocation } from "react-router";
import type { Equipment } from "@/types/models";
import { useAuth } from "@/hooks/use-auth";
import { LINKS } from "@/utils/paths";
import { BookingPanel } from "@/components/rentals/booking-panel";
import { Select } from "@/components/ui/field";

export function RentBlock({ item }: { item: Equipment }) {
  const { user } = useAuth();
  const location = useLocation();
  const [quantity, setQuantity] = useState(1);

  if (!user) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-neutral-400">
          Войдите, чтобы проверить свободные даты и забронировать.
        </p>
        <Link
          to={LINKS.login}
          state={{ from: location.pathname }}
          className="flex h-11 items-center justify-center rounded-full bg-accent text-neutral-950 font-medium"
        >
          Войти и забронировать
        </Link>
      </div>
    );
  }

  const options = [1, 2, 3, 4, 5].filter((n) => n <= item.stock);

  return (
    <div className="space-y-4">
      {item.stock > 1 && (
        <Select
          label="Количество"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
        >
          {options.map((n) => (
            <option key={n} value={n}>
              {n} шт.
            </option>
          ))}
        </Select>
      )}
      <BookingPanel equipmentId={item.id} quantity={quantity} />
    </div>
  );
}
