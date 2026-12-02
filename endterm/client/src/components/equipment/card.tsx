import { Link } from "react-router";
import type { Equipment } from "@/types/models";
import { formatPrice } from "@/utils/format";
import { categoryLabel } from "@/utils/labels";
import { LINKS } from "@/utils/paths";
import { StarIcon } from "@/components/equipment/star-icon";
import { EquipmentImage } from "@/components/equipment/image";

export function EquipmentCard({ item }: { item: Equipment }) {
  return (
    <Link
      to={LINKS.equipmentDetails(item.id)}
      className="group flex flex-col rounded-2xl bg-neutral-900/60 border border-neutral-900 hover:border-neutral-700 overflow-hidden transition-colors"
    >
      <div className="relative aspect-[4/3] bg-gradient-to-b from-neutral-800/40 to-neutral-900/40">
        <EquipmentImage
          src={item.image}
          alt={item.title}
          className="p-4 group-hover:scale-[1.03] transition-transform duration-300"
        />
        {item.stock > 1 && (
          <span className="absolute top-3 left-3 text-[11px] rounded-full bg-neutral-950/70 backdrop-blur px-2 py-1 text-neutral-300">
            {item.stock} шт.
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-center justify-between text-xs text-neutral-500">
          <span>
            {categoryLabel(item.category)} · {item.brand}
          </span>
          <span className="flex items-center gap-1 text-neutral-300">
            <StarIcon /> {item.rating.toFixed(1)}
          </span>
        </div>
        <h3 className="font-medium leading-snug line-clamp-2">{item.title}</h3>
        <p className="mt-auto pt-2">
          <span className="text-lg font-medium">{formatPrice(item.pricePerDay)}</span>
          <span className="text-neutral-500 text-sm"> / сутки</span>
        </p>
      </div>
    </Link>
  );
}
