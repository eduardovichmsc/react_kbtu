import { Link } from "react-router";
import { useFetch } from "@/hooks/use-fetch";
import { useAuth } from "@/hooks/use-auth";
import { EquipmentCard } from "@/components/equipment/card";
import { CardSkeleton } from "@/components/ui/spinner";
import { ErrorState } from "@/components/ui/states";
import { CATEGORY_LABELS } from "@/utils/labels";
import { LINKS } from "@/utils/paths";
import type { Category, Equipment, Paginated } from "@/types/models";

const FEATURED: Category[] = [
  "cameras",
  "lenses",
  "light",
  "sound",
  "stabilizers",
  "displays",
];

const STEPS = [
  {
    title: "Найдите технику",
    text: "239 позиций: камеры, оптика, свет, звук. Поиск, фильтры по бренду, байонету и цене.",
  },
  {
    title: "Соберите комплект",
    text: "Сохраните набор под тип съёмки — интервью, клип, свадьба — и видьте цену за сутки и залог.",
  },
  {
    title: "Забронируйте даты",
    text: "Система проверит, свободна ли каждая позиция, и посчитает скидку: от 3 дней −10%, от 7 дней −20%.",
  },
];

export default function HomePage() {
  const { user } = useAuth();
  const {
    data: popular,
    error,
    reload,
  } = useFetch<Paginated<Equipment>>("/equipment?sort=popular&limit=8");

  return (
    <div className="space-y-20">
      <section className="relative overflow-hidden rounded-3xl border border-neutral-900 bg-[radial-gradient(ellipse_at_top_right,_#ff5b2e33,_transparent_55%)] px-6 py-14 sm:px-12 sm:py-20">
        <h1 className="mt-6 text-4xl sm:text-6xl font-medium tracking-tight max-w-3xl leading-[1.05]">
          Аренда фото и видеотехники под вашу съёмку
        </h1>
        <p className="mt-5 text-lg text-neutral-400 max-w-xl">
          Собирайте комплекты, проверяйте занятость на даты и бронируйте камеры,
          объективы, свет и звук в пару кликов.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to={LINKS.equipment}
            className="inline-flex h-12 items-center px-6 rounded-full bg-accent text-neutral-950 font-medium hover:bg-[#ff7a55]"
          >
            Открыть каталог
          </Link>
          <Link
            to={user ? LINKS.kitNew : LINKS.signup}
            className="inline-flex h-12 items-center px-6 rounded-full border border-neutral-700 hover:border-neutral-500"
          >
            {user ? "Собрать комплект" : "Создать аккаунт"}
          </Link>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-medium">Категории</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {FEATURED.map((category) => (
            <Link
              key={category}
              to={`${LINKS.equipment}?category=${category}`}
              className="rounded-2xl border border-neutral-900 bg-neutral-900/50 p-5 hover:border-accent/60 transition-colors"
            >
              <span className="text-neutral-200">
                {CATEGORY_LABELS[category]}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-medium">Чаще всего берут</h2>
          <Link
            to={`${LINKS.equipment}?sort=popular`}
            className="text-sm text-accent"
          >
            Весь каталог →
          </Link>
        </div>
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {!popular
              ? [1, 2, 3, 4].map((n) => <CardSkeleton key={n} />)
              : popular.data.map((item) => (
                  <EquipmentCard key={item.id} item={item} />
                ))}
          </div>
        )}
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        {STEPS.map((step) => (
          <div
            key={step.title}
            className="rounded-2xl border border-neutral-900 p-6 space-y-3"
          >
            <h3 className="text-lg font-medium">{step.title}</h3>
            <p className="text-neutral-400 text-sm leading-relaxed">
              {step.text}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
