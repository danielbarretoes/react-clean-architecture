import { RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@core/config/query-client";
import { router } from "@routing/app-routes";
import { TenantProvider } from "@app/tenant";
import { AuthProvider } from "@app/auth";

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TenantProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </TenantProvider>
    </QueryClientProvider>
  );
}
