import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@app/auth";
import { FullScreenLoader } from "../components/full-screen-loader";

export const AuthGuard = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullScreenLoader />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};
