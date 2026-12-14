import { describe, expect, it, vi } from 'vitest';
import { createHorizonPublicApi } from './horizon-public-api';
import { createStaticProjectsSource } from './projects-sources';

const KEY = `G${'F'.repeat(55)}`;
const config = { foundationPublicKey: KEY, horizonUrl: 'https://h.test', explorerBaseUrl: 'https://e.test', programName: 'Donación monetaria' };

const payment = (n: number, amount: string, overrides = {}) => ({
  id: String(n), paging_token: String(n), type: 'payment', created_at: '2026-12-10T14:05:00Z',
  transaction_hash: String(n).padStart(64, '0'), asset_type: 'native', from: `GDONOR${'A'.repeat(50)}`, to: KEY, amount, ...overrides,
});

const respond = (records: unknown[]) =>
  vi.fn(async () => new Response(JSON.stringify({ _embedded: { records } }), { status: 200 }));

describe('createHorizonPublicApi', () => {
  it('calcula el total ignorando pagos que no son donaciones', async () => {
    const fetchFn = respond([payment(3, '75'), payment(2, '1200.5'), { ...payment(1, '10000'), type: 'create_account' }]);
    const api = createHorizonPublicApi({ config, fetchFn, now: () => new Date('2026-12-12T12:00:00Z') });
    const total = await api.getTotalDonated();
    expect(total).toMatchObject({ amountXlm: '1275.5', paymentsCount: 2, programName: 'Donación monetaria' });
  });

  it('lista transacciones de la más reciente a la más antigua con cursor', async () => {
    const fetchFn = respond([payment(3, '75'), payment(2, '20'), payment(1, '5')]);
    const api = createHorizonPublicApi({ config, fetchFn });
    const page = await api.listTransactions({ limit: 2 });
    expect(page.items.map((t) => t.amountXlm)).toEqual(['75', '20']);
    expect(page.nextCursor).toBe('2');
    expect(page.items[0].explorerUrl).toContain('https://e.test/tx/');
  });

  it('sin fuente propia muestra los seis proyectos sin montos', async () => {
    const api = createHorizonPublicApi({ config, fetchFn: respond([]) });
    const data = await api.getProjects();
    expect(data.projects).toHaveLength(6);
    expect(data.unassignedXlm).toBeNull();
  });

  it('delega los proyectos en la fuente que se le inyecte', async () => {
    const custom = { projects: [{ id: 'x', name: 'X', description: 'Y', allocatedXlm: '5' }], unassignedXlm: '1' };
    const api = createHorizonPublicApi({ config, fetchFn: respond([]), projects: createStaticProjectsSource(custom) });
    expect(await api.getProjects()).toEqual(custom);
  });

  it('una cuenta sin fondear (404) da total cero', async () => {
    const fetchFn = vi.fn(async () => new Response('{}', { status: 404 }));
    const api = createHorizonPublicApi({ config, fetchFn });
    expect(await api.getTotalDonated()).toMatchObject({ amountXlm: '0', paymentsCount: 0 });
  });

  it('propaga errores de Horizon', async () => {
    const fetchFn = vi.fn(async () => new Response('{}', { status: 500 }));
    const api = createHorizonPublicApi({ config, fetchFn });
    await expect(api.getTotalDonated()).rejects.toThrow(/500/);
  });
});
