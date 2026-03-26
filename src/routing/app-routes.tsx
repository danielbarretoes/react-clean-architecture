import { createBrowserRouter, Navigate } from "react-router-dom";
import { TenantGuard, AuthGuard } from "./guards";
import { LoginPage } from "@ui/pages/auth";
import { DashboardLayout } from "@ui/layouts";
import { DashboardPage } from "@ui/pages/dashboard";

export const router = createBrowserRouter([
  {
    element: <TenantGuard />,
    children: [
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        element: <AuthGuard />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              { path: "/", element: <Navigate to="/dashboard" replace /> },
              { path: "/dashboard", element: <DashboardPage /> },
            ],
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/dashboard" replace />,
  },
]);
