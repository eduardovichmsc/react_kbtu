import { Link, useParams } from "react-router";
import type { Kit } from "@/types/models";
import { useFetch } from "@/hooks/use-fetch";
import { KitForm } from "@/components/kits/form";
import { PageLoader } from "@/components/ui/spinner";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { LINKS } from "@/utils/paths";

export default function KitEditPage() {
  const { id } = useParams();
  const { data: kit, loading, error, reload } = useFetch<Kit>(`/kits/${id}`);

  if (error?.status === 404 || error?.status === 400) {
    return (
      <EmptyState
        title="Комплект не найден"
        action={
          <Link to={LINKS.kits} className="text-accent">
            К списку комплектов
          </Link>
        }
      />
    );
  }
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || !kit) return <PageLoader />;

  return <KitForm kit={kit} />;
}
