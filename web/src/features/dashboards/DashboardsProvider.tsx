import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { AdminApis } from './admin/ports';
import type { PublicDashboardApi } from './public/ports';

interface DashboardsContextValue {
  publicApi?: PublicDashboardApi;
  admin?: AdminApis;
}

const DashboardsContext = createContext<DashboardsContextValue>({});

/**
 * Inyecta los adaptadores (Horizon/HTTP o datos de prueba) a los hooks de los tableros.
 * Crea los adaptadores una sola vez (fuera del render o con useMemo).
 */
export function DashboardsProvider({
  publicApi,
  admin,
  children,
}: DashboardsContextValue & { children: ReactNode }) {
  const value = useMemo(() => ({ publicApi, admin }), [publicApi, admin]);
  return <DashboardsContext.Provider value={value}>{children}</DashboardsContext.Provider>;
}

export function usePublicApi(): PublicDashboardApi {
  const { publicApi } = useContext(DashboardsContext);
  if (!publicApi) throw new Error('Falta DashboardsProvider con publicApi');
  return publicApi;
}

export function useAdminApis(): AdminApis {
  const { admin } = useContext(DashboardsContext);
  if (!admin) throw new Error('Falta DashboardsProvider con admin');
  return admin;
}
