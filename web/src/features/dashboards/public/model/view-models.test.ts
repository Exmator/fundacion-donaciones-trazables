import { describe, expect, it } from 'vitest';
import { toTotalView, toTransactionView } from './view-models';

describe('view models públicos', () => {
  it('el total no incluye metas ni porcentajes', () => {
    const view = toTotalView({ programName: 'Donación monetaria', amountXlm: '1555.5', paymentsCount: 4, asOf: '2026-12-12T12:00:00Z' });
    expect(view.amountLabel).toBe('1.555,5 XLM');
    expect(view.paymentsLabel).toBe('4 donaciones recibidas');
    expect(Object.keys(view)).not.toContain('goal');
  });

  it('singulariza una sola donación', () => {
    const view = toTotalView({ programName: 'P', amountXlm: '1', paymentsCount: 1, asOf: '2026-12-12T12:00:00Z' });
    expect(view.paymentsLabel).toBe('1 donación recibida');
  });

  it('la transacción muestra hash acortado y enlace', () => {
    const view = toTransactionView({ id: '9', hash: 'b'.repeat(64), amountXlm: '75', createdAt: '2026-12-10T14:05:00Z', walletShort: 'GAAA…7777', explorerUrl: 'https://e.test/tx/x' });
    expect(view.hashShort).toBe('bbbbbbbb…bbbbbbbb');
    expect(view.explorerUrl).toBe('https://e.test/tx/x');
  });
});
