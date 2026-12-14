import { describe, expect, it } from 'vitest';
import { seedDonations } from '../adapters/mock-admin-seed';
import type { ProjectDto } from '../../shared/dto/project.dto';
import { summarizeAllocations } from './summarize-by-project';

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
