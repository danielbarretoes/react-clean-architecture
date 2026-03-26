import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { Tenant } from "@core/types";

interface TenantContextValue {
  tenant: Tenant | null;
  isTenantValid: boolean;
  isLoading: boolean;
  setTenant: (tenant: Tenant) => void;
}

const TenantContext = createContext<TenantContextValue | null>(null);

export const TenantProvider = ({ children }: { children: ReactNode }) => {
  const [tenant, setTenantState] = useState<Tenant | null>(() => {
    const storedTenantId = localStorage.getItem("tenant_id");
    return storedTenantId
      ? { id: storedTenantId, name: "", slug: "", isActive: true }
      : null;
  });
  const [isLoading] = useState(false);

  const setTenant = useCallback((newTenant: Tenant) => {
    setTenantState(newTenant);
    if (newTenant?.id) {
      localStorage.setItem("tenant_id", newTenant.id);
    }
  }, []);

  return (
    <TenantContext.Provider
      value={{
        tenant,
        isTenantValid: !!tenant?.isActive,
        isLoading,
        setTenant,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = (): TenantContextValue => {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error("useTenant must be used within a TenantProvider");
  }
  return context;
};
