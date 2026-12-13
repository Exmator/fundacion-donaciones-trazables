import { describe, expect, it } from 'vitest';
import { seedDonations, seedProjects } from '../adapters/mock-admin-seed';
import { summarizeByProject } from './summarize-by-project';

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
