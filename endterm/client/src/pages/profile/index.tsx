import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import type { Message } from "@/types/models";
import { useAuth } from "@/hooks/use-auth";
import { useRentals } from "@/hooks/use-rentals";
import { useKits } from "@/hooks/use-kits";
import { Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/states";
import { Spinner } from "@/components/ui/spinner";
import { formatDay, formatFullDate, formatPrice } from "@/utils/format";
import { STATUS_LABELS, STATUS_STYLES } from "@/utils/labels";
import { LINKS } from "@/utils/paths";
import { cn } from "@/utils/cn";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { rentals, loading, error } = useRentals();
  const { kits } = useKits();

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  const isPhoneValid = phone === "" || /^[+\d\s()-]{6,20}$/.test(phone);
  const nameError = name.trim().length < 2 ? "Минимум 2 символа" : null;
  const phoneError = isPhoneValid ? null : "Например: +7 700 123 45 67";
  const hasErrors = nameError !== null || phoneError !== null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (hasErrors) return;

    setSaving(true);
    setMessage(null);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim() });
      setMessage({ kind: "success", text: "Профиль сохранён" });
    } catch (err) {
      setMessage({ kind: "error", text: (err as Error).message });
    }
    setSaving(false);
  }

  if (!user) return null;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <div className="size-14 rounded-full bg-accent grid place-items-center text-xl font-bold text-neutral-950">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium">{user.name}</h1>
          <p className="text-neutral-400 text-sm">{user.email}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_1.4fr] gap-8">
        <section className="rounded-3xl border border-neutral-900 bg-neutral-900/40 p-6 space-y-5">
          <h2 className="text-lg font-medium">Данные аккаунта</h2>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-neutral-500">Email</dt>
              <dd className="mt-1 break-all">{user.email}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">С нами с</dt>
              <dd className="mt-1">{formatFullDate(user.createdAt)}</dd>
            </div>
          </dl>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Имя"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={nameError}
              maxLength={50}
            />
            <Input
              label="Телефон"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              error={phoneError}
              placeholder="+7 700 123 45 67"
            />
            {message && <Alert kind={message.kind}>{message.text}</Alert>}
            <Button type="submit" loading={saving} disabled={hasErrors}>
              Сохранить
            </Button>
          </form>
        </section>

        <section className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <Counter label="Аренд" value={rentals.length} to={LINKS.rentals} />
            <Counter label="Комплектов" value={kits.length} to={LINKS.kits} />
          </div>

          <div className="rounded-3xl border border-neutral-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Последняя активность</h2>
              <Link to={LINKS.rentals} className="text-sm text-accent">
                Все аренды →
              </Link>
            </div>
            {loading ? (
              <Spinner className="text-accent" />
            ) : error ? (
              <p className="text-sm text-red-400">{error.message}</p>
            ) : rentals.length === 0 ? (
              <p className="text-sm text-neutral-500">Вы ещё ничего не арендовали.</p>
            ) : (
              <ul className="divide-y divide-neutral-900">
                {rentals.slice(0, 5).map((rental) => (
                  <li key={rental.id} className="py-3 flex items-center gap-3 text-sm">
                    <span
                      className={cn(
                        "text-xs rounded-full px-2 py-0.5 shrink-0",
                        STATUS_STYLES[rental.status],
                      )}
                    >
                      {STATUS_LABELS[rental.status]}
                    </span>
                    <span className="flex-1 min-w-0 truncate">
                      {rental.kit
                        ? `Комплект «${rental.kit.name}»`
                        : rental.items.map((item) => item.equipment.title).join(", ")}
                    </span>
                    <span className="text-neutral-500 shrink-0">{formatDay(rental.startDate)}</span>
                    <span className="shrink-0 tabular-nums">{formatPrice(rental.total)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

interface CounterProps {
  label: string;
  value: number;
  to: string;
}

function Counter({ label, value, to }: CounterProps) {
  return (
    <Link
      to={to}
      className="rounded-2xl border border-neutral-900 bg-neutral-900/40 p-4 hover:border-neutral-700"
    >
      <p className="text-2xl font-medium tabular-nums">{value}</p>
      <p className="text-xs text-neutral-500 mt-1">{label}</p>
    </Link>
  );
}
