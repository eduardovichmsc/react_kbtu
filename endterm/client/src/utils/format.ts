const money = new Intl.NumberFormat("ru-RU");
const fullDate = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
const day = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", timeZone: "UTC" });

export const formatPrice = (value: number) => `${money.format(value)} ₸`;
export const formatDay = (iso: string) => day.format(new Date(iso));
export const formatFullDate = (iso: string) => fullDate.format(new Date(iso));
export const isoDay = (iso: string) => iso.slice(0, 10);

export function plural(n: number, [one, few, many]: string[]) {
  const last = n % 10;
  const lastTwo = n % 100;

  if (lastTwo >= 11 && lastTwo <= 14) return `${n} ${many}`;
  if (last === 1) return `${n} ${one}`;
  if (last >= 2 && last <= 4) return `${n} ${few}`;
  return `${n} ${many}`;
}

export const days = (n: number) => plural(n, ["день", "дня", "дней"]);
