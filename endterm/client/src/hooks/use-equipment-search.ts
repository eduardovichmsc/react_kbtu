import { useSearchParams } from "react-router";
import type { EquipmentQuery } from "@/types/models";

const PAGE_SIZE = "12";

function toList(value: string | null) {
  return value ? value.split(",") : [];
}

export function useEquipmentSearch() {
  const [params, setParams] = useSearchParams();

  const query: EquipmentQuery = {
    q: params.get("q") ?? "",
    category: toList(params.get("category")),
    brand: toList(params.get("brand")),
    mount: toList(params.get("mount")),
    condition: toList(params.get("condition")),
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    minRating: params.get("minRating") ?? "",
    multiStock: params.get("multiStock") ?? "",
    sort: params.get("sort") ?? "popular",
    order: params.get("order") ?? "desc",
  };

  function setParam(name: string, value: string) {
    const next = new URLSearchParams(params);

    if (value) next.set(name, value);
    else next.delete(name);

    if (name !== "page") next.delete("page");

    const isTyping = ["q", "minPrice", "maxPrice"].includes(name);
    setParams(next, { replace: isTyping });
  }

  function toggleValue(name: "category" | "brand" | "mount" | "condition", value: string) {
    const list = query[name];
    const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
    setParam(name, next.join(","));
  }

  function reset() {
    setParams({});
  }

  const single = [query.minPrice, query.maxPrice, query.minRating, query.multiStock];
  const activeFilters =
    query.category.length +
    query.brand.length +
    query.mount.length +
    query.condition.length +
    single.filter((value) => value !== "").length;

  const searchParams = new URLSearchParams(params);
  searchParams.set("limit", PAGE_SIZE);

  return { query, search: searchParams.toString(), setParam, toggleValue, reset, activeFilters };
}
