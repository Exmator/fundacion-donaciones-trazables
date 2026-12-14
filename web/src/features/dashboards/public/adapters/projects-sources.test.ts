import { describe, expect, it, vi } from 'vitest';
import type { PublicProjectsDto } from '../../shared/dto/public.dto';
import { createHttpPublicProjectsSource, createStaticProjectsSource, withFallback } from './projects-sources';

const declared: PublicProjectsDto = {
  projects: [{ id: 'salarios', name: 'Salarios', description: 'Equipo', allocatedXlm: '150' }],
  unassignedXlm: '30',
};

describe('fuentes de proyectos públicos', () => {
  it('lee los proyectos del endpoint público', async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify(declared), { status: 200 }));
    const source = createHttpPublicProjectsSource('/api', fetchFn);
    expect(await source.getProjects()).toEqual(declared);
    expect(fetchFn).toHaveBeenCalledWith('/api/public/projects');
  });

  it('falla si la API responde con error', async () => {
    const source = createHttpPublicProjectsSource('/api', vi.fn(async () => new Response('{}', { status: 503 })));
    await expect(source.getProjects()).rejects.toThrow(/503/);
  });

  it('la fuente fija trae los seis proyectos sin montos', async () => {
    const data = await createStaticProjectsSource().getProjects();
    expect(data.projects).toHaveLength(6);
    expect(data.projects.every((p) => p.allocatedXlm === null)).toBe(true);
  });

  it('usa la alternativa cuando la principal falla, y no cuando funciona', async () => {
    const broken = createHttpPublicProjectsSource('/api', vi.fn(async () => new Response('{}', { status: 500 })));
    const working = createStaticProjectsSource(declared);
    expect((await withFallback(broken, createStaticProjectsSource()).getProjects()).projects).toHaveLength(6);
    expect(await withFallback(working, createStaticProjectsSource()).getProjects()).toEqual(declared);
  });
});
