import { Link } from "react-router";
import type { DashboardData } from "@/types/models";
import { useFetch } from "@/hooks/use-fetch";
import { useAuth } from "@/hooks/use-auth";
import { BarList } from "@/components/dashboard/bar-list";
import { Panel } from "@/components/dashboard/panel";
import { StatCard } from "@/components/dashboard/stat-card";
import { PageLoader } from "@/components/ui/spinner";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { formatPrice } from "@/utils/format";
import { STATUS_LABELS, categoryLabel } from "@/utils/labels";
import { LINKS } from "@/utils/paths";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, error, loading, reload } =
    useFetch<DashboardData>("/dashboard");

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || !data) return <PageLoader />;

  const { stats } = data;

  const statusRows = data.byStatus.map((row) => ({
    label: STATUS_LABELS[row.status],
    value: row.count,
    text: String(row.count),
    to: `${LINKS.rentals}?status=${row.status}`,
  }));

  const spendRows = data.spendByCategory.map((row) => ({
    label: categoryLabel(row.category),
    value: row.amount,
    text: formatPrice(row.amount),
    to: `${LINKS.equipment}?category=${row.category}`,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-medium">
          Привет, {user?.name.split(" ")[0]}
        </h1>
        <p className="text-neutral-400 mt-1">
          Сводка по вашим арендам и комплектам.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Потрачено"
          value={formatPrice(stats.totalSpent)}
          hint="без отменённых"
          to={LINKS.rentals}
        />
        <StatCard
          label="Средний чек"
          value={formatPrice(stats.averageCheck)}
          hint="за одну аренду"
          to={LINKS.rentals}
        />
        <StatCard
          label="Всего аренд"
          value={stats.totalRentals}
          hint={`${stats.activeRentals} в работе`}
          to={LINKS.rentals}
        />
        <StatCard
          label="Комплектов"
          value={stats.kitsCount}
          hint="сохранено у вас"
          to={LINKS.kits}
        />
      </div>

      {stats.totalRentals === 0 ? (
        <EmptyState
          title="Здесь появится статистика"
          text="Забронируйте первую технику, и мы посчитаем ваши траты."
          action={
            <Link to={LINKS.equipment} className="text-accent">
              Открыть каталог
            </Link>
          }
        />
      ) : (
        <div className="grid lg:grid-cols-2 gap-4">
          <Panel title="Аренды по статусам">
            <BarList rows={statusRows} />
          </Panel>
          <Panel title="Траты по категориям">
            <BarList rows={spendRows} />
          </Panel>
        </div>
      )}
    </div>
  );
}
