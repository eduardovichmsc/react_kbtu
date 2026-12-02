import { Link, useLocation } from "react-router";
import { LINKS } from "@/utils/paths";

export default function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <div className="text-center py-20 space-y-6">
      <p className="text-8xl sm:text-9xl font-bold tracking-tighter text-neutral-800">404</p>
      <h1 className="text-2xl sm:text-3xl font-medium">Кадр не найден</h1>
      <p className="text-neutral-400">
        Страницы <code className="text-neutral-300">{pathname}</code> не существует.
      </p>
      <div className="flex gap-3 justify-center flex-wrap">
        <Link
          to={LINKS.home}
          className="inline-flex h-11 items-center px-5 rounded-full bg-accent text-neutral-950 font-medium"
        >
          На главную
        </Link>
        <Link
          to={LINKS.equipment}
          className="inline-flex h-11 items-center px-5 rounded-full border border-neutral-800 hover:border-neutral-600"
        >
          Каталог
        </Link>
      </div>
    </div>
  );
}
