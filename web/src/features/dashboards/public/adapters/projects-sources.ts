import type { PublicProjectsDto } from '../../shared/dto/public.dto';
import { STATIC_PUBLIC_PROJECTS } from '../content/fund-usage';
import type { PublicProjectsSource } from '../ports';

/** Lee los proyectos y montos repartidos que declara la fundación: GET {baseUrl}/public/projects. */
export function createHttpPublicProjectsSource(
  baseUrl: string,
  fetchFn: typeof fetch = fetch,
): PublicProjectsSource {
  return {
    async getProjects() {
      const response = await fetchFn(`${baseUrl}/public/projects`);
      if (!response.ok) throw new Error(`La API respondió ${response.status}`);
      return (await response.json()) as PublicProjectsDto;
    },
  };
}

/** Los seis proyectos sin montos; sirve mientras no haya backend. */
export function createStaticProjectsSource(
  projects: PublicProjectsDto = STATIC_PUBLIC_PROJECTS,
): PublicProjectsSource {
  return { getProjects: async () => projects };
}

/** Si la fuente principal falla, muestra la alternativa en vez de dejar el tablero vacío. */
export function withFallback(
  primary: PublicProjectsSource,
  fallback: PublicProjectsSource,
): PublicProjectsSource {
  return {
    async getProjects() {
      try {
        return await primary.getProjects();
      } catch {
        return fallback.getProjects();
      }
    },
  };
}
