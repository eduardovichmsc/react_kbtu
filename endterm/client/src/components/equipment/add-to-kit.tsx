import { useState } from "react";
import { Link } from "react-router";
import type { Kit, Message } from "@/types/models";
import { useKits } from "@/hooks/use-kits";
import { LINKS } from "@/utils/paths";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/states";

export function AddToKit({ equipmentId }: { equipmentId: number }) {
  const { kits, loading, error, saving, addItem } = useKits();
  const [kitId, setKitId] = useState("");
  const [message, setMessage] = useState<Message | null>(null);

  async function handleAdd() {
    const kit = kits.find((k) => k.id === Number(kitId));
    if (!kit) return;

    try {
      await addItem(kit, equipmentId);
      setMessage({ kind: "success", text: `Добавлено в «${kit.name}»` });
    } catch (e) {
      setMessage({ kind: "error", text: (e as Error).message });
    }
  }

  function getLabel(kit: Kit) {
    const inKit = kit.items.find((item) => item.equipment.id === equipmentId);
    return inKit ? `${kit.name} (уже ${inKit.quantity} шт.)` : kit.name;
  }

  return (
    <div className="rounded-3xl border border-neutral-900 p-6 space-y-3">
      <h2 className="font-medium">Добавить в комплект</h2>
      {loading ? (
        <p className="text-sm text-neutral-500">Загружаем комплекты…</p>
      ) : error ? (
        <p className="text-sm text-red-400">{error.message}</p>
      ) : kits.length === 0 ? (
        <p className="text-sm text-neutral-400">
          У вас пока нет комплектов.{" "}
          <Link to={LINKS.kitNew} className="text-accent">
            Создать
          </Link>
        </p>
      ) : (
        <div className="flex gap-2">
          <select
            value={kitId}
            onChange={(e) => {
              setKitId(e.target.value);
              setMessage(null);
            }}
            aria-label="Комплект"
            className="flex-1 min-w-0 h-11 rounded-xl bg-neutral-900 border border-neutral-800 px-3 cursor-pointer"
          >
            <option value="">Выберите комплект</option>
            {kits.map((kit) => (
              <option key={kit.id} value={kit.id}>
                {getLabel(kit)}
              </option>
            ))}
          </select>
          <Button variant="secondary" onClick={handleAdd} disabled={!kitId} loading={saving}>
            Добавить
          </Button>
        </div>
      )}
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
    </div>
  );
}
