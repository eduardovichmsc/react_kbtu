import { Link } from "react-router";
import { LINKS } from "@/utils/paths";
import { Button } from "./button";

export function OfflineNotice({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="max-w-lg mx-auto text-center py-16 space-y-5">
      <div className="mx-auto size-16 rounded-full border border-neutral-800 grid place-items-center">
        <svg
          viewBox="0 0 24 24"
          className="size-8 text-accent"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden
        >
          <path
            d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01M3 3l18 18"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <h2 className="text-2xl font-medium">Нет подключения к интернету</h2>
      <p className="text-neutral-400">
        Эти данные ещё не сохранены на устройстве. Страницы, которые вы уже открывали — каталог,
        карточки техники, ваши комплекты и аренды — доступны офлайн.
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Button onClick={onRetry}>Повторить</Button>
        <Link
          to={LINKS.equipment}
          className="inline-flex h-11 items-center px-5 rounded-full border border-neutral-800 hover:border-neutral-600"
        >
          Открыть каталог
        </Link>
      </div>
    </div>
  );
}
