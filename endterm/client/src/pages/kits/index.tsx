import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import type { Kit, Message } from "@/types/models";
import { useKits } from "@/hooks/use-kits";
import { KitCard } from "@/components/kits/card";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/spinner";
import { Alert, EmptyState, ErrorState } from "@/components/ui/states";
import { LINKS } from "@/utils/paths";

export default function KitsPage() {
  const { kits, loading, error, reload, remove, saving } = useKits();
  const location = useLocation();
  const navigate = useNavigate();

  const saved = location.state?.message;
  const [message, setMessage] = useState<Message | null>(
    saved ? { kind: "success", text: saved } : null,
  );

  async function handleDelete(kit: Kit) {
    try {
      await remove(kit.id);
      setMessage({ kind: "success", text: `Комплект «${kit.name}» удалён` });
    } catch (e) {
      setMessage({ kind: "error", text: (e as Error).message });
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-medium">Мои комплекты</h1>
          <p className="text-neutral-400 mt-1">
            Наборы техники под разные съёмки. Бронируйте весь комплект сразу.
          </p>
        </div>
        <Button onClick={() => navigate(LINKS.kitNew)}>Новый комплект</Button>
      </div>

      {message && <Alert kind={message.kind}>{message.text}</Alert>}

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading ? (
        <PageLoader />
      ) : kits.length === 0 ? (
        <EmptyState
          title="Комплектов пока нет"
          text="Соберите первый набор: например, камера + объектив + петличка для интервью."
          action={
            <Button onClick={() => navigate(LINKS.kitNew)}>
              Собрать комплект
            </Button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {kits.map((kit) => (
            <KitCard
              key={kit.id}
              kit={kit}
              deleting={saving}
              onDelete={() => handleDelete(kit)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
