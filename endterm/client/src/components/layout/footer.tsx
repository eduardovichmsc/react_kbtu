import { Link } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { NAV } from "@/utils/paths";
import { Logo } from "@/components/layout/logo";

export function Footer() {
  const { user } = useAuth();
  const links = NAV.filter((link) => !link.auth || user);

  return (
    <footer className="border-t border-neutral-900 mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row gap-4 sm:items-center justify-between text-sm text-neutral-500">
        <div className="flex items-center gap-3 text-neutral-300">
          <Logo />
        </div>
        <nav className="flex flex-wrap gap-4" aria-label="Навигация в подвале">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
