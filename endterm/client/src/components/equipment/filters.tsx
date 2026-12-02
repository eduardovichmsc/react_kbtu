import { useState, type ReactNode } from "react";
import type { EquipmentFilters, EquipmentQuery } from "@/types/models";
import { CONDITION_LABELS, categoryLabel } from "@/utils/labels";
import { cn } from "@/utils/cn";

interface Props {
  filters: EquipmentFilters | null;
  query: EquipmentQuery;
  setParam: (name: string, value: string) => void;
  toggleValue: (
    name: "category" | "brand" | "mount" | "condition",
    value: string,
  ) => void;
  reset: () => void;
  activeFilters: number;
}

const RATINGS = [
  { value: "", label: "Любой" },
  { value: "4", label: "★ 4+" },
  { value: "4.5", label: "★ 4.5+" },
  { value: "4.8", label: "★ 4.8+" },
];

export function FiltersPanel(props: Props) {
  const { filters, query, setParam, toggleValue, reset, activeFilters } = props;
  const [showAllBrands, setShowAllBrands] = useState(false);

  const brands =
    filters?.brands.filter((brand) => brand.value !== "Other") ?? [];
  const topBrands = [...brands].sort((a, b) => b.count - a.count).slice(0, 8);
  const visibleBrands = showAllBrands ? brands : topBrands;

  const priceClass =
    "w-full h-10 rounded-lg bg-neutral-900 border border-neutral-800 px-3 text-sm focus:outline-none focus:border-accent";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-medium">
          Фильтры{" "}
          {activeFilters > 0 && (
            <span className="text-accent">· {activeFilters}</span>
          )}
        </h2>
        {activeFilters > 0 && (
          <button
            onClick={reset}
            className="text-sm text-neutral-400 hover:text-white cursor-pointer"
          >
            Сбросить
          </button>
        )}
      </div>

      <Group title="Категория">
        {filters?.categories.map((category) => (
          <Check
            key={category.value}
            label={categoryLabel(category.value)}
            count={category.count}
            checked={query.category.includes(category.value)}
            onChange={() => toggleValue("category", category.value)}
          />
        ))}
      </Group>

      <Group title="Цена за сутки, ₸">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder={filters ? `от ${filters.price.min}` : "от"}
            value={query.minPrice}
            onChange={(e) => setParam("minPrice", e.target.value)}
            className={priceClass}
            aria-label="Цена от"
          />
          <span className="text-neutral-600">—</span>
          <input
            type="number"
            min={0}
            placeholder={filters ? `до ${filters.price.max}` : "до"}
            value={query.maxPrice}
            onChange={(e) => setParam("maxPrice", e.target.value)}
            className={priceClass}
            aria-label="Цена до"
          />
        </div>
      </Group>

      <Group title="Бренд">
        {visibleBrands.map((brand) => (
          <Check
            key={brand.value}
            label={brand.value}
            count={brand.count}
            checked={query.brand.includes(brand.value)}
            onChange={() => toggleValue("brand", brand.value)}
          />
        ))}
        {brands.length > 8 && (
          <button
            onClick={() => setShowAllBrands(!showAllBrands)}
            className="text-sm text-accent cursor-pointer"
          >
            {showAllBrands ? "Свернуть" : `Все бренды (${brands.length})`}
          </button>
        )}
      </Group>

      <Group title="Байонет">
        {filters?.mounts.map((mount) => (
          <Check
            key={mount.value}
            label={mount.value}
            count={mount.count}
            checked={query.mount.includes(mount.value)}
            onChange={() => toggleValue("mount", mount.value)}
          />
        ))}
      </Group>

      <Group title="Состояние">
        {filters?.conditions.map((condition) => (
          <Check
            key={condition}
            label={CONDITION_LABELS[condition]}
            checked={query.condition.includes(condition)}
            onChange={() => toggleValue("condition", condition)}
          />
        ))}
      </Group>

      <Group title="Рейтинг">
        <div className="flex gap-2 flex-wrap">
          {RATINGS.map((rating) => (
            <Chip
              key={rating.value}
              className="px-3"
              active={query.minRating === rating.value}
              onClick={() => setParam("minRating", rating.value)}
            >
              {rating.label}
            </Chip>
          ))}
        </div>
      </Group>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-2.5 border-t border-neutral-900 pt-4">
      <legend className="text-xs uppercase tracking-wider text-neutral-500 mb-2.5">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

interface CheckProps {
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}

function Check({ label, count, checked, onChange }: CheckProps) {
  return (
    <label className="flex items-center gap-2.5 text-sm cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-4 accent-[var(--color-accent)] cursor-pointer"
      />
      <span
        className={cn(
          "flex-1",
          checked ? "text-white" : "text-neutral-300 group-hover:text-white",
        )}
      >
        {label}
      </span>
      {count !== undefined && (
        <span className="text-xs text-neutral-600">{count}</span>
      )}
    </label>
  );
}

interface ChipProps {
  active: boolean;
  onClick: () => void;
  className: string;
  children: ReactNode;
}

function Chip({ active, onClick, className, children }: ChipProps) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-9 rounded-full text-sm border cursor-pointer transition-colors",
        active
          ? "bg-white text-neutral-950 border-white"
          : "border-neutral-800 text-neutral-300 hover:border-neutral-600",
        className,
      )}
    >
      {children}
    </button>
  );
}
