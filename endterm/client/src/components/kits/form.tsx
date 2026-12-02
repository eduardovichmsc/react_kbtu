import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import type { Equipment, Kit, KitInput, KitPurpose } from "@/types/models";
import { kitsService, validateKit } from "@/services/kits.service";
import { formatPrice } from "@/utils/format";
import { PURPOSE_LABELS } from "@/utils/labels";
import { LINKS } from "@/utils/paths";
import { EquipmentPicker } from "@/components/kits/equipment-picker";
import { KitLine } from "@/components/kits/line";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { Alert } from "@/components/ui/states";

interface Line {
  equipment: Equipment;
  quantity: number;
}

export function KitForm({ kit }: { kit: Kit | null }) {
  const navigate = useNavigate();

  const [name, setName] = useState(kit?.name ?? "");
  const [description, setDescription] = useState(kit?.description ?? "");
  const [purpose, setPurpose] = useState<KitPurpose>(kit?.purpose ?? "interview");
  const [lines, setLines] = useState<Line[]>(kit?.items ?? []);

  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const input: KitInput = {
    name,
    description,
    purpose,
    items: lines.map((line) => ({ equipmentId: line.equipment.id, quantity: line.quantity })),
  };
  const validation = validateKit(input);
  const errors = submitted ? validation : {};

  const totals = useMemo(() => {
    let perDay = 0;
    let deposit = 0;
    for (const line of lines) {
      perDay += line.equipment.pricePerDay * line.quantity;
      deposit += line.equipment.deposit * line.quantity;
    }
    return { perDay, deposit };
  }, [lines]);

  function setQuantity(equipmentId: number, quantity: number) {
    if (quantity < 1 || quantity > 5) return;
    setLines(
      lines.map((line) => (line.equipment.id === equipmentId ? { ...line, quantity } : line)),
    );
  }

  function removeLine(equipmentId: number) {
    setLines(lines.filter((line) => line.equipment.id !== equipmentId));
  }

  function addEquipment(equipment: Equipment) {
    const existing = lines.find((line) => line.equipment.id === equipment.id);
    if (existing) setQuantity(equipment.id, existing.quantity + 1);
    else setLines([...lines, { equipment, quantity: 1 }]);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(validation).length > 0) return;

    setSaving(true);
    setServerError(null);
    try {
      if (kit) await kitsService.update(kit.id, input);
      else await kitsService.create(input);

      const message = `Комплект «${name.trim()}» ${kit ? "сохранён" : "создан"}`;
      navigate(LINKS.kits, { state: { message } });
    } catch (err) {
      setServerError((err as Error).message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link to={LINKS.kits} className="text-sm text-neutral-500 hover:text-white">
            ← Комплекты
          </Link>
          <h1 className="text-3xl sm:text-4xl font-medium mt-2">
            {kit ? "Редактирование комплекта" : "Новый комплект"}
          </h1>
        </div>
      </div>

      {serverError && <Alert kind="error">{serverError}</Alert>}

      <div className="grid lg:grid-cols-[1fr_380px] gap-8">
        <div className="space-y-6 min-w-0">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Название"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              maxLength={60}
              placeholder="Интервью на 2 камеры"
            />
            <Select
              label="Тип съёмки"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value as KitPurpose)}
            >
              {Object.entries(PURPOSE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <Textarea
            label="Описание"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={errors.description}
            maxLength={500}
            hint={`${description.length}/500`}
            placeholder="Для чего этот набор, что важно не забыть"
          />

          <section className="space-y-3">
            <h2 className="font-medium">
              Состав{" "}
              {lines.length > 0 && <span className="text-neutral-500">· {lines.length}</span>}
            </h2>
            {errors.items && (
              <p className="text-sm text-red-400" role="alert">
                {errors.items}
              </p>
            )}
            {lines.length === 0 ? (
              <p className="text-sm text-neutral-500 rounded-2xl border border-dashed border-neutral-800 p-6 text-center">
                Найдите технику справа и добавьте её в комплект.
              </p>
            ) : (
              <ul className="divide-y divide-neutral-900 rounded-2xl border border-neutral-900">
                {lines.map((line) => (
                  <KitLine
                    key={line.equipment.id}
                    equipment={line.equipment}
                    quantity={line.quantity}
                    onQuantity={(quantity) => setQuantity(line.equipment.id, quantity)}
                    onRemove={() => removeLine(line.equipment.id)}
                  />
                ))}
              </ul>
            )}
          </section>

          <div className="rounded-2xl bg-neutral-900/60 p-5 flex flex-wrap items-center gap-6">
            <div>
              <p className="text-xs text-neutral-500">В сутки</p>
              <p className="text-xl font-medium">{formatPrice(totals.perDay)}</p>
            </div>
            <div>
              <p className="text-xs text-neutral-500">Залог</p>
              <p className="text-xl font-medium">{formatPrice(totals.deposit)}</p>
            </div>
            <div className="ml-auto flex gap-2">
              <Link
                to={LINKS.kits}
                className="inline-flex h-11 items-center px-5 rounded-full text-neutral-300 hover:bg-neutral-900"
              >
                Отмена
              </Link>
              <Button type="submit" loading={saving}>
                {kit ? "Сохранить" : "Создать комплект"}
              </Button>
            </div>
          </div>
        </div>

        <EquipmentPicker
          onAdd={addEquipment}
          selectedIds={lines.map((line) => line.equipment.id)}
        />
      </div>
    </form>
  );
}
