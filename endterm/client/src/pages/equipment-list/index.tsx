import { useState } from "react";
import { useEquipmentSearch } from "@/hooks/use-equipment-search";
import type { Equipment, Paginated, EquipmentFilters } from "@/types/models";
import { useFetch } from "@/hooks/use-fetch";
import { useDebounce } from "@/hooks/use-debounce";
import { EquipmentCard } from "@/components/equipment/card";
import { FiltersPanel } from "@/components/equipment/filters";
import { Pagination } from "@/components/equipment/pagination";
import { CardSkeleton } from "@/components/ui/spinner";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Button } from "@/components/ui/button";
import { SORT_LABELS } from "@/utils/labels";
import { plural } from "@/utils/format";
import { cn } from "@/utils/cn";

export default function EquipmentListPage() {
  const { query, search, setParam, toggleValue, reset, activeFilters } = useEquipmentSearch();
  const [showFilters, setShowFilters] = useState(false);

  const debouncedSearch = useDebounce(search, 300);
  const {
    data: result,
    loading,
    error,
    reload,
  } = useFetch<Paginated<Equipment>>(`/equipment?${debouncedSearch}`);
  const filters = useFetch<EquipmentFilters>("/equipment/filters");

  const isAsc = query.order === "asc";
  const orderLabel = isAsc ? "По возрастанию" : "По убыванию";

  let subtitle = "Загрузка…";
  if (error) subtitle = "Нет данных";
  if (result) subtitle = plural(result.meta.total, ["позиция", "позиции", "позиций"]);

  function changePage(page: number) {
    setParam("page", String(page));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl sm:text-4xl font-medium">Каталог техники</h1>
          <p className="text-neutral-400 mt-1">{subtitle}</p>
        </div>
        <div className="relative w-full sm:w-96">
          <svg
            viewBox="0 0 24 24"
            className="size-5 absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query.q}
            onChange={(e) => setParam("q", e.target.value)}
            maxLength={100}
            placeholder="Sony FX3, объектив 50mm ..."
            aria-label="Поиск по каталогу"
            className="w-full h-12 rounded-full bg-neutral-900 border border-neutral-800 pl-12 pr-4 focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          className="lg:hidden"
          onClick={() => setShowFilters(!showFilters)}
          aria-expanded={showFilters}
        >
          Фильтры
        </Button>
        <label className="flex items-center gap-2 text-sm text-neutral-400">
          Сортировать по
          <select
            value={query.sort}
            onChange={(e) => setParam("sort", e.target.value)}
            className="h-9 rounded-full bg-neutral-900 border border-neutral-800 px-3 text-white cursor-pointer"
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() => setParam("order", isAsc ? "desc" : "asc")}
          className="h-9 px-3 rounded-full bg-neutral-900 border border-neutral-800 text-sm cursor-pointer hover:border-neutral-600"
          aria-label={orderLabel}
          title={orderLabel}
        >
          {isAsc ? "↑ возр." : "↓ убыв."}
        </button>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-8">
        <aside className={cn("lg:block", showFilters ? "block" : "hidden")} aria-label="Фильтры">
          <div className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto pr-1">
            <FiltersPanel
              filters={filters.data}
              query={query}
              setParam={setParam}
              toggleValue={toggleValue}
              reset={reset}
              activeFilters={activeFilters}
            />
          </div>
        </aside>

        <section className="space-y-8 min-w-0" aria-busy={loading}>
          {error ? (
            <ErrorState error={error} onRetry={reload} />
          ) : !result ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <CardSkeleton key={n} />
              ))}
            </div>
          ) : result.data.length === 0 ? (
            <EmptyState
              title="Ничего не найдено"
              text="Попробуйте изменить запрос или убрать часть фильтров."
              action={
                <Button variant="secondary" onClick={reset}>
                  Сбросить всё
                </Button>
              }
            />
          ) : (
            <>
              <div
                className={cn(
                  "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 transition-opacity",
                  loading && "opacity-50",
                )}
              >
                {result.data.map((item) => (
                  <EquipmentCard key={item.id} item={item} />
                ))}
              </div>
              <Pagination
                page={result.meta.page}
                totalPages={result.meta.totalPages}
                onChange={changePage}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
