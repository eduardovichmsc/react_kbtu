import { Link, useParams } from "react-router";
import type { EquipmentDetails } from "@/types/models";
import { useFetch } from "@/hooks/use-fetch";
import { useAuth } from "@/hooks/use-auth";
import { AddToKit } from "@/components/equipment/add-to-kit";
import { EquipmentCard } from "@/components/equipment/card";
import { EquipmentImage } from "@/components/equipment/image";
import { StarIcon } from "@/components/equipment/star-icon";
import { RentBlock } from "@/components/equipment/rent-block";
import { PageLoader } from "@/components/ui/spinner";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { formatPrice } from "@/utils/format";
import { CONDITION_LABELS, categoryLabel } from "@/utils/labels";
import { LINKS } from "@/utils/paths";

export default function EquipmentDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const {
    data: item,
    loading,
    error,
    reload,
  } = useFetch<EquipmentDetails>(`/equipment/${id}`);

  if (error?.status === 404 || error?.status === 400) {
    return (
      <EmptyState
        title="Такой техники нет"
        text={`Позиция «${id}» не найдена.`}
        action={
          <Link to={LINKS.equipment} className="text-accent">
            Вернуться в каталог
          </Link>
        }
      />
    );
  }
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || !item) return <PageLoader />;

  const specs = [
    { label: "Категория", value: categoryLabel(item.category) },
    { label: "Бренд", value: item.brand },
    { label: "Байонет", value: item.mount ?? "-" },
    { label: "Рейтинг", value: item.rating.toFixed(1) },
    { label: "Состояние", value: CONDITION_LABELS[item.condition] },
    { label: "В наличии", value: `${item.stock} шт.` },
    { label: "Залог", value: formatPrice(item.deposit) },
    { label: "Вес", value: item.weightKg ? `${item.weightKg} кг` : "—" },
    { label: "Аренд всего", value: item.rentCount },
  ];

  return (
    <div className="space-y-14">
      <nav className="text-sm text-neutral-500" aria-label="Хлебные крошки">
        <Link to={LINKS.equipment} className="hover:text-white">
          Каталог
        </Link>
        <span className="mx-2">/</span>
        <Link
          to={`${LINKS.equipment}?category=${item.category}`}
          className="hover:text-white"
        >
          {categoryLabel(item.category)}
        </Link>
      </nav>

      <div className="grid lg:grid-cols-[1fr_400px] gap-10">
        <div className="space-y-8 min-w-0">
          <div className="relative aspect-[4/3] rounded-3xl border border-neutral-900 bg-gradient-to-b from-neutral-900 to-neutral-950">
            <EquipmentImage
              src={item.image}
              alt={item.title}
              className="p-10"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm text-neutral-400">
              <span className="flex items-center gap-1 text-white">
                <StarIcon /> {item.rating.toFixed(1)}
              </span>
              <span>·</span>
              <span>{item.brand}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-medium leading-tight">
              {item.title}
            </h1>
            <p className="text-neutral-300 leading-relaxed">
              {item.description}
            </p>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-px rounded-2xl overflow-hidden border border-neutral-900 bg-neutral-900">
            {specs.map((spec) => (
              <div key={spec.label} className="bg-neutral-950 p-4">
                <dt className="text-xs text-neutral-500">{spec.label}</dt>
                <dd className="mt-1">{spec.value}</dd>
              </div>
            ))}
          </dl>

          {item.included.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-medium">В комплекте</h2>
              <ul className="flex flex-wrap gap-2">
                {item.included.map((name) => (
                  <li
                    key={name}
                    className="rounded-full border border-neutral-800 px-3 py-1.5 text-sm text-neutral-300"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="lg:sticky lg:top-24 space-y-4">
            <div className="rounded-3xl border border-neutral-900 bg-neutral-900/40 p-6 space-y-5">
              <p>
                <span className="text-3xl font-medium">
                  {formatPrice(item.pricePerDay)}
                </span>
                <span className="text-neutral-500"> / сутки</span>
              </p>
              <RentBlock item={item} />
            </div>
            {user && <AddToKit equipmentId={item.id} />}
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="block text-center text-xs text-neutral-600 hover:text-neutral-400"
            >
              Источник данных: pixelrental.kz ↗
            </a>
          </div>
        </aside>
      </div>

      {item.similar.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-2xl font-medium">Похожая техника</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {item.similar.map((similar) => (
              <EquipmentCard key={similar.id} item={similar} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
