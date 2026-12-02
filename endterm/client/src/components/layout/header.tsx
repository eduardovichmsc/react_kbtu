import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { LINKS, NAV } from "@/utils/paths";
import { cn } from "@/utils/cn";
import { Logo } from "@/components/layout/logo";
import { OnlineIndicator } from "./online-indicator";

function navClass({ isActive }: { isActive: boolean }) {
  return cn(
    "px-3 py-2 rounded-full text-sm transition-colors whitespace-nowrap",
    isActive ? "text-white bg-neutral-900" : "text-neutral-400 hover:text-white",
  );
}

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = NAV.filter((link) => !link.auth || user);

  function closeMenu() {
    setOpen(false);
  }

  function handleLogout() {
    logout();
    navigate(LINKS.home);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-900 bg-neutral-950/85 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
        <Link
          to={LINKS.home}
          onClick={closeMenu}
          className="shrink-0"
          aria-label="FrameRent — на главную"
        >
          <Logo />
        </Link>

        <nav className="hidden lg:flex items-center gap-1 ml-4" aria-label="Основная навигация">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={navClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <OnlineIndicator />
          {user && (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to={LINKS.profile}
                aria-label={`Профиль: ${user.name}`}
                className="flex items-center gap-2 rounded-full p-1 xl:pr-3 hover:bg-neutral-900"
              >
                <span className="size-8 rounded-full bg-accent text-neutral-950 font-bold grid place-items-center text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden xl:inline text-sm max-w-32 truncate">Профиль</span>
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm text-neutral-400 hover:text-white px-2 cursor-pointer"
              >
                Выйти
              </button>
            </div>
          )}

          {!user && (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to={LINKS.login}
                className="text-sm text-neutral-300 hover:text-white px-3 py-2"
              >
                Войти
              </Link>
              <Link
                to={LINKS.signup}
                className="text-sm bg-white text-neutral-950 rounded-full px-4 py-2 font-medium hover:bg-neutral-200"
              >
                Регистрация
              </Link>
            </div>
          )}

          <button
            className="lg:hidden size-10 grid place-items-center rounded-full hover:bg-neutral-900 cursor-pointer"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label="Меню"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden
            >
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          onClick={closeMenu}
          className="lg:hidden border-t border-neutral-900 px-4 py-3 flex flex-col gap-1"
          aria-label="Мобильная навигация"
        >
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={navClass}>
              {link.label}
            </NavLink>
          ))}
          <div className="border-t border-neutral-900 mt-2 pt-2 flex flex-col gap-1">
            {user ? (
              <>
                <NavLink to={LINKS.profile} className={navClass}>
                  Профиль
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="text-left px-3 py-2 text-sm text-neutral-400 cursor-pointer"
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <NavLink to={LINKS.login} className={navClass}>
                  Войти
                </NavLink>
                <NavLink to={LINKS.signup} className={navClass}>
                  Регистрация
                </NavLink>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
