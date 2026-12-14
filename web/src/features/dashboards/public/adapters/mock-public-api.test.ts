import { describe, expect, it } from 'vitest';
import { createMockPublicApi } from './mock-public-api';

describe('mock del tablero público', () => {
  const api = createMockPublicApi();

  it('suma los pagos de ejemplo', async () => {
    expect(await api.getTotalDonated()).toMatchObject({ amountXlm: '1555.5', paymentsCount: 4 });
  });

  it('pagina las transacciones de la más reciente a la más antigua', async () => {
    const first = await api.listTransactions({ limit: 3 });
    expect(first.items[0].amountXlm).toBe('75');
    expect(first.nextCursor).toBe('3');
    const second = await api.listTransactions({ cursor: first.nextCursor ?? undefined, limit: 3 });
    expect(second.items).toHaveLength(1);
    expect(second.nextCursor).toBeNull();
  });

  it('no expone la wallet completa del donante', async () => {
    const { items } = await api.listTransactions();
    expect(items.every((t) => t.walletShort.length === 9 && t.walletShort.includes('…'))).toBe(true);
  });

  it('reparte montos entre los seis proyectos y muestra lo que falta', async () => {
    const data = await api.getProjects();
    expect(data.projects.map((p) => p.allocatedXlm)).toEqual(['500', '150', '100', '0', '0', '0']);
    expect(data.unassignedXlm).toBe('730.5');
  });
});
