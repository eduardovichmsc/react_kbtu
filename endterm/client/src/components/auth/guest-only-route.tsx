import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { LINKS } from "@/utils/paths";

export function GuestOnlyRoute() {
  const { user } = useAuth();
  const location = useLocation();

  if (user) return <Navigate to={location.state?.from ?? LINKS.dashboard} replace />;
  return <Outlet />;
}
