import { Link } from "react-router";

interface Props {
  label: string;
  value: string | number;
  hint: string;
  to: string;
}

export function StatCard({ label, value, hint, to }: Props) {
  return (
    <Link
      to={to}
      className="rounded-3xl border border-neutral-900 bg-neutral-900/40 p-5 sm:p-6 hover:border-neutral-700 transition-colors"
    >
      <p className="text-sm text-neutral-400">{label}</p>
      <p className="text-xl sm:text-3xl font-medium mt-2 tabular-nums">{value}</p>
      <p className="text-xs text-neutral-500 mt-1">{hint}</p>
    </Link>
  );
}
