import type { Equipment } from "@/types/models";
import { formatPrice } from "@/utils/format";
import { EquipmentImage } from "@/components/equipment/image";

interface Props {
  equipment: Equipment;
  quantity: number;
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
}

export function KitLine({ equipment, quantity, onQuantity, onRemove }: Props) {
  const buttonClass =
    "size-8 rounded-full border border-neutral-800 cursor-pointer disabled:opacity-40";

  return (
    <li className="flex items-center gap-3 p-3">
      <div className="relative size-12 shrink-0 rounded-lg bg-neutral-900">
        <EquipmentImage src={equipment.image} alt="" className="p-1" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="truncate">{equipment.title}</p>
        <p className="text-xs text-neutral-500">
          {formatPrice(equipment.pricePerDay)} / сутки · в наличии {equipment.stock}
        </p>
      </div>
      <div className="flex items-center gap-1" aria-label={`Количество: ${quantity}`}>
        <button
          type="button"
          onClick={() => onQuantity(quantity - 1)}
          className={buttonClass}
          disabled={quantity <= 1}
          aria-label="Меньше"
        >
          −
        </button>
        <span className="w-6 text-center tabular-nums">{quantity}</span>
        <button
          type="button"
          onClick={() => onQuantity(quantity + 1)}
          className={buttonClass}
          disabled={quantity >= 5}
          aria-label="Больше"
        >
          +
        </button>
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="text-neutral-500 hover:text-red-400 px-2 cursor-pointer"
        aria-label={`Убрать ${equipment.title}`}
      >
        ✕
      </button>
    </li>
  );
}
