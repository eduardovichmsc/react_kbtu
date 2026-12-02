import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { LINKS } from "@/utils/paths";

export function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    const from = location.pathname + location.search;
    return <Navigate to={LINKS.login} state={{ from }} replace />;
  }

  return <Outlet />;
}
