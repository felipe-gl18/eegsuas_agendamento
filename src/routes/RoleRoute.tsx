import { Navigate, Outlet } from "react-router-dom";
import { useAuthentication } from "../contexts/authentication/useAuthentication";
import type { UserRole } from "../contexts/authentication/types"; // adjust path

export function RoleRoute({ allow }: { allow: UserRole[] }) {
  const { user, isInitializing } = useAuthentication();

  if (isInitializing) return null;

  const allowed =
    !!user && (user.role === "SUPER_ADMIN" || allow.includes(user.role));

  if (!allowed) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}
