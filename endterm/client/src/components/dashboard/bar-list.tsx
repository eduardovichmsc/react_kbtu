import { Link } from "react-router";

interface Row {
  label: string;
  value: number;
  text: string;
  to: string;
}

export function BarList({ rows }: { rows: Row[] }) {
  if (rows.length === 0) return <p className="text-sm text-neutral-500">Пока нет данных.</p>;

  const max = Math.max(1, ...rows.map((row) => row.value));

  return (
    <ul className="space-y-2">
      {rows.map((row) => (
        <li key={row.label}>
          <Link
            to={row.to}
            className="block rounded-xl -mx-3 px-3 py-2 hover:bg-neutral-900 transition-colors"
          >
            <div className="flex justify-between gap-4 text-sm mb-2">
              <span>{row.label}</span>
              <span className="tabular-nums text-neutral-400">{row.text}</span>
            </div>
            <div className="h-2 rounded-full bg-neutral-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${(row.value / max) * 100}%` }}
              />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
