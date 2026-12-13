import { describe, expect, it } from 'vitest';
import {
  isIncomingNativePayment,
  summarizePayments,
  toPublicTransaction,
  type HorizonPaymentRecord,
} from './payments';

const FOUNDATION = `G${'F'.repeat(55)}`;
const DONOR = `GDONOR${'A'.repeat(50)}`;

const base: HorizonPaymentRecord = {
  id: '1', paging_token: '1', type: 'payment', created_at: '2026-12-10T14:05:00Z',
  transaction_hash: 'h'.repeat(64), asset_type: 'native', from: DONOR, to: FOUNDATION, amount: '10.5',
};

describe('pagos recibidos por la fundación', () => {
  it('acepta solo pagos nativos exitosos hacia la fundación', () => {
    expect(isIncomingNativePayment(base, FOUNDATION)).toBe(true);
    expect(isIncomingNativePayment({ ...base, type: 'create_account' }, FOUNDATION)).toBe(false);
    expect(isIncomingNativePayment({ ...base, asset_type: 'credit_alphanum4' }, FOUNDATION)).toBe(false);
    expect(isIncomingNativePayment({ ...base, to: DONOR }, FOUNDATION)).toBe(false);
    expect(isIncomingNativePayment({ ...base, from: FOUNDATION }, FOUNDATION)).toBe(false);
    expect(isIncomingNativePayment({ ...base, transaction_successful: false }, FOUNDATION)).toBe(false);
  });

  it('suma montos y cuenta pagos', () => {
    const second = { ...base, id: '2', amount: '0.5' };
    const summary = summarizePayments([base, second].filter((r): r is typeof base & { from: string; to: string; amount: string } => isIncomingNativePayment(r, FOUNDATION)));
    expect(summary).toEqual({ amountXlm: '11', count: 2 });
  });

  it('la transacción pública no expone la wallet completa ni datos personales', () => {
    const tx = toPublicTransaction({ ...base, from: DONOR, to: FOUNDATION, amount: '10.5' });
    expect(tx.walletShort).toBe('GDON…AAAA');
    expect(JSON.stringify(tx)).not.toContain(DONOR);
    expect(tx.explorerUrl).toContain(`/tx/${base.transaction_hash}`);
  });
});
