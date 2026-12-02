import { useState } from "react";
import type { Equipment, Paginated } from "@/types/models";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetch } from "@/hooks/use-fetch";
import { formatPrice } from "@/utils/format";
import { categoryLabel } from "@/utils/labels";
import { EquipmentImage } from "@/components/equipment/image";
import { Spinner } from "@/components/ui/spinner";

interface Props {
  onAdd: (equipment: Equipment) => void;
  selectedIds: number[];
}

export function EquipmentPicker({ onAdd, selectedIds }: Props) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounce(search.trim(), 350);

  const params = new URLSearchParams({ q, page: String(page), limit: "8" });
  const { data: result, loading, error } = useFetch<Paginated<Equipment>>(`/equipment?${params}`);

  const totalPages = result?.meta.totalPages ?? 1;
  const pageButtonClass = "text-neutral-400 hover:text-white disabled:opacity-30 cursor-pointer";

  return (
    <aside className="rounded-3xl border border-neutral-900 p-5 space-y-4 lg:sticky lg:top-24 self-start">
      <h2 className="font-medium">Добавить технику</h2>
      <input
        type="search"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        maxLength={100}
        placeholder="Поиск: FX3, Aputure, петличка…"
        aria-label="Поиск техники для комплекта"
        className="w-full h-11 rounded-xl bg-neutral-900 border border-neutral-800 px-4 focus:outline-none focus:border-accent"
      />

      {error ? (
        <p className="text-sm text-red-400">{error.message}</p>
      ) : !result ? (
        <div className="py-8 grid place-items-center">
          <Spinner className="text-accent" />
        </div>
      ) : result.data.length === 0 ? (
        <p className="text-sm text-neutral-500 py-4 text-center">Ничего не найдено</p>
      ) : (
        <ul className={`space-y-1 ${loading ? "opacity-50" : ""}`}>
          {result.data.map((item) => {
            const selected = selectedIds.includes(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onAdd(item)}
                  aria-label={`Добавить: ${item.title}`}
                  className="w-full flex items-center gap-3 rounded-xl p-2 text-left hover:bg-neutral-900 cursor-pointer"
                >
                  <div className="relative size-10 shrink-0 rounded-lg bg-neutral-900">
                    <EquipmentImage src={item.image} alt="" className="p-1" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{item.title}</p>
                    <p className="text-xs text-neutral-500">
                      {categoryLabel(item.category)} · {formatPrice(item.pricePerDay)}
                    </p>
                  </div>
                  <span className={`text-sm ${selected ? "text-emerald-400" : "text-accent"}`}>
                    {selected ? "+1" : "+"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className={pageButtonClass}
          >
            ← Назад
          </button>
          <span className="text-neutral-500">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className={pageButtonClass}
          >
            Вперёд →
          </button>
        </div>
      )}
    </aside>
  );
}
