import { describe, expect, it } from 'vitest';
import { ConflictError, PaymentNotVerifiedError } from '../domain/errors';
import type { ChainPayment } from '../domain/payment';
import { openDatabase } from '../infrastructure/db/database';
import { SqliteDonationRepository } from '../infrastructure/db/sqlite-donation-repository';
import { ConfirmMoneyDonation } from './confirm-money-donation';
import { ReconcilePayments } from './reconcile-payments';
import { RegisterDonation } from './register-donation';
import { RejectDonation } from './reject-donation';

const FOUNDATION = `G${'F'.repeat(55)}`;
const DONOR = `G${'D'.repeat(55)}`;
const HASH = 'a'.repeat(64);

async function setup(changes: Partial<ChainPayment> = {}) {
  const donations = new SqliteDonationRepository(openDatabase(':memory:'));
  const donation = await new RegisterDonation(donations, { now: () => new Date() }).execute({
    name: 'Persona de Prueba',
    documentId: '1000000001',
    personType: 'NATURAL',
    email: 'prueba@example.com',
    amountXlm: '10.5',
  });
  const payment: ChainPayment = {
    txHash: HASH,
    memo: donation.memoCode,
    from: DONOR,
    to: FOUNDATION,
    amountXlm: '10.5000000',
    createdAt: '2026-12-13T15:00:00Z',
    ...changes,
  };
  const chain = { getPayments: async () => [payment], listRecentPayments: async () => [payment] };
  return {
    donations,
    donation,
    confirm: new ConfirmMoneyDonation(donations, chain, FOUNDATION),
    reject: new RejectDonation(donations),
    reconcile: new ReconcilePayments(donations, chain, FOUNDATION),
  };
}

describe('donación en dinero (HU-01)', () => {
  it('pasa a recibida cuando el pago coincide, con la fecha de la cadena', async () => {
    const { donation, confirm } = await setup();
    const result = await confirm.execute(donation.id, HASH);
    expect(result).toMatchObject({ status: 'RECIBIDA', txHash: HASH, receivedAt: '2026-12-13T15:00:00Z' });
    await expect(confirm.execute(donation.id, HASH)).resolves.toMatchObject({ status: 'RECIBIDA' });
  });

  it.each<[string, Partial<ChainPayment>]>([
    ['otro monto', { amountXlm: '1' }],
    ['otro destino', { to: DONOR }],
    ['otro memo', { memo: 'DM-00000000' }],
    ['pago a sí misma', { from: FOUNDATION }],
  ])('no confirma un pago con %s', async (_case, changes) => {
    const { donation, donations, confirm } = await setup(changes);
    await expect(confirm.execute(donation.id, HASH)).rejects.toThrow(PaymentNotVerifiedError);
    expect((await donations.findById(donation.id))?.status).toBe('PENDIENTE');
  });

  it('queda rechazada si el donante desiste', async () => {
    const { donation, reject } = await setup();
    await expect(reject.execute(donation.id)).resolves.toMatchObject({ status: 'RECHAZADA' });
  });

  it('no permite rechazar una donación ya recibida', async () => {
    const { donation, confirm, reject } = await setup();
    await confirm.execute(donation.id, HASH);
    await expect(reject.execute(donation.id)).rejects.toThrow(ConflictError);
  });

  it('recupera una rechazada si llega el pago válido, una sola vez', async () => {
    const { donation, donations, reject, reconcile } = await setup();
    await reject.execute(donation.id);
    expect(await reconcile.execute()).toBe(1);
    expect(await reconcile.execute()).toBe(0);
    expect((await donations.findById(donation.id))?.status).toBe('RECIBIDA');
  });
});
