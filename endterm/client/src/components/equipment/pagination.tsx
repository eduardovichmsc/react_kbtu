import { Fragment } from "react";
import { cn } from "@/utils/cn";

interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
  }

  const buttonClass =
    "min-w-10 h-10 px-3 rounded-full text-sm transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <nav className="flex items-center justify-center gap-1 flex-wrap" aria-label="Страницы">
      <button
        className={cn(buttonClass, "hover:bg-neutral-900")}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Предыдущая страница"
      >
        ←
      </button>

      {pages.map((p, i) => (
        <Fragment key={p}>
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-2 text-neutral-600">…</span>}
          <button
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              buttonClass,
              p === page
                ? "bg-white text-neutral-950 font-medium"
                : "hover:bg-neutral-900 text-neutral-300",
            )}
          >
            {p}
          </button>
        </Fragment>
      ))}

      <button
        className={cn(buttonClass, "hover:bg-neutral-900")}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="Следующая страница"
      >
        →
      </button>
    </nav>
  );
}
