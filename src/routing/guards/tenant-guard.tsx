import { Outlet, Navigate } from "react-router-dom";
import { useTenant } from "@app/tenant";
import { FullScreenLoader } from "../components/full-screen-loader";

export const TenantGuard = () => {
  const { isTenantValid, isLoading } = useTenant();

  if (isLoading) return <FullScreenLoader />;

  if (!isTenantValid) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
