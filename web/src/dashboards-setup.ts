// Conecta los tableros (épicas 3 y 4) sin modificarlos.
import {
  createHorizonPublicApi,
  createMockAdminApis,
  createMockPublicApi,
  readDashboardsConfig,
} from './features/dashboards';

// readDashboardsConfig solo aplica valores por defecto si la variable no existe.
const env = Object.fromEntries(
  Object.entries(import.meta.env as Record<string, string>).filter(([, value]) => value !== ''),
);

export const publicApi = env.VITE_FOUNDATION_PUBLIC_KEY
  ? createHorizonPublicApi({ config: readDashboardsConfig(env) })
  : createMockPublicApi();

// El backend del tablero privado aún no existe: usa datos ficticios.
export const adminApis = createMockAdminApis();
