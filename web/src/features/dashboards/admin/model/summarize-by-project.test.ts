import { describe, expect, it } from 'vitest';
import { seedDonations, seedProjects } from '../adapters/mock-admin-seed';
import type { ProjectDto } from '../../shared/dto/project.dto';
import { summarizeAllocations, summarizeByProject } from './summarize-by-project';

describe('summarizeByProject', () => {
  const summaries = summarizeByProject(seedDonations(), seedProjects());

  it('separa pendientes de recibidas en cada proyecto', () => {
    const comedor = summaries.find((s) => s.projectId === 'p-comedor');
    expect(comedor?.received.count).toBe(1);
    expect(comedor?.received.valueCop).toBe(540000);
    expect(comedor?.pending.count).toBe(1);
    expect(comedor?.pending.valueCop).toBe(320000);
  });

  it('desglosa por tipo y suma XLM en el proyecto monetario', () => {
    const dinero = summaries.find((s) => s.projectId === 'p-dinero');
    expect(dinero?.byType.map((t) => t.type)).toEqual(['DINERO']);
    expect(dinero?.received.amountXlm).toBe('1480.5');
    expect(dinero?.pending.amountXlm).toBe('75');
  });

  it('incluye proyectos sin donaciones', () => {
    const antiguo = summaries.find((s) => s.projectId === 'p-antiguo');
    expect(antiguo).toMatchObject({ received: { count: 0 }, pending: { count: 0 }, byType: [] });
  });
});

describe('summarizeAllocations', () => {
  const project = (id: string, name: string): ProjectDto => ({
    id, name, description: '', acceptedTypes: ['DINERO'], active: true, isDefault: false,
  });
  const projects = [
    project('salarios', 'Salarios'),
    project('servicios-arriendo', 'Servicios y arriendo'),
    project('seguridad-social', 'Seguridad social'),
    project('tangibles', 'Tangibles'),
  ];
  const summary = summarizeAllocations(seedDonations(), projects);
  const of = (id: string) => summary.projects.find((p) => p.projectId === id)!;

  it('suma lo repartido a cada proyecto, con su valor en pesos', () => {
    expect(of('salarios').total).toEqual({ count: 1, valueCop: 150000, amountXlm: '150' });
    expect(of('seguridad-social').total.valueCop).toBe(500000);
    expect(of('salarios').byType.map((t) => t.type)).toEqual(['DINERO']);
  });

  it('incluye proyectos sin repartos', () => {
    expect(of('tangibles').total.count).toBe(0);
    expect(of('tangibles').byType).toEqual([]);
  });

  it('calcula lo recibido que falta repartir', () => {
    expect(summary.unassigned).toEqual({ count: 2, valueCop: 730500, amountXlm: '730.5' });
  });

  it('separa lo pendiente, que aún no se puede repartir', () => {
    expect(summary.pending).toEqual({ count: 3, valueCop: 395000, amountXlm: '75' });
  });
});
