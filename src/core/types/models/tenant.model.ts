export interface Tenant {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface TenantState {
  tenant: Tenant | null;
  isTenantValid: boolean;
  isLoading: boolean;
}
