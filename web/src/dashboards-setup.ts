// Conecta los tableros (épicas 3 y 4) sin modificarlos.
import {
  createHorizonPublicApi,
  createHttpAdminApis,
  createHttpClient,
  createHttpPublicProjectsSource,
  createMockAdminApis,
  createMockPublicApi,
  createStaticProjectsSource,
  readDashboardsConfig,
  withFallback,
} from './features/dashboards';

// readDashboardsConfig solo aplica valores por defecto si la variable no existe.
const env = Object.fromEntries(
  Object.entries(import.meta.env as Record<string, string>).filter(([, value]) => value !== ''),
);
const config =
  env.VITE_USE_MOCKS !== 'true' && env.VITE_FOUNDATION_PUBLIC_KEY ? readDashboardsConfig(env) : null;

// El total y las transacciones salen de Horizon; los proyectos y sus montos, de la API.
// Si la API no responde se muestran los seis proyectos sin montos.
export const publicApi = config
  ? createHorizonPublicApi({
      config,
      projects: withFallback(
        createHttpPublicProjectsSource(config.adminApiBaseUrl),
        createStaticProjectsSource(),
      ),
    })
  : createMockPublicApi();

const PROJECT_HAS_MONEY = 'No se puede desactivar un proyecto con dinero asignado';

/** Avisa en una ventana cuando la API se niega a desactivar un proyecto con dinero. */
function createAdminApis(baseUrl: string) {
  const apis = createHttpAdminApis(createHttpClient(baseUrl));
  return {
    ...apis,
    projects: {
      ...apis.projects,
      async setActive(projectId: string, active: boolean) {
        try {
          return await apis.projects.setActive(projectId, active);
        } catch (error) {
          // 422 es la única razón por la que la API rechaza desactivar un proyecto existente.
          if (active || (error as { status?: number }).status !== 422) throw error;
          window.alert(PROJECT_HAS_MONEY);
          throw new Error(PROJECT_HAS_MONEY);
        }
      },
    },
  };
}

// El tablero privado usa la API; VITE_USE_MOCKS=true trabaja con datos ficticios.
export const adminApis =
  env.VITE_USE_MOCKS === 'true' ? createMockAdminApis() : createAdminApis(env.VITE_API_URL ?? '/api');
