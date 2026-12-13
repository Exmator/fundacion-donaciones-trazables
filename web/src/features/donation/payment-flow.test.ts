import { describe, expect, it, vi } from 'vitest';
import type { PublicDonation } from './api';
import { SignatureDeclined } from './freighter';
import { createPaymentFlow } from './payment-flow';

const donation = (status: PublicDonation['status']): PublicDonation => ({
  id: '1',
  programCode: 'DM',
  memoCode: 'DM-7F3K9Q2A',
  amountXlm: '5',
  status,
  txHash: null,
});

function setup() {
  const clock = { time: 0 };
  const deps = {
    sign: vi.fn(async () => ({ hash: 'abc', submit: vi.fn(async () => {}) })),
    confirm: vi.fn(async () => donation('RECIBIDA')),
    reject: vi.fn(async () => donation('RECHAZADA')),
    now: () => clock.time,
  };
  return { clock, deps, flow: createPaymentFlow(deps) };
}

describe('flujo de pago (HU-01)', () => {
  it('firma, envía y confirma', async () => {
    const { flow, deps } = setup();
    await expect(flow.pay()).resolves.toMatchObject({ status: 'RECIBIDA' });
    expect(deps.confirm).toHaveBeenCalledWith('abc');
  });

  it('rechaza la donación si el donante cancela la firma', async () => {
    const { flow, deps } = setup();
    deps.sign.mockRejectedValueOnce(new SignatureDeclined());
    await expect(flow.pay()).resolves.toMatchObject({ status: 'RECHAZADA' });
    expect(deps.confirm).not.toHaveBeenCalled();
  });

  it('no rechaza ante un error técnico', async () => {
    const { flow, deps } = setup();
    deps.sign.mockRejectedValueOnce(new Error('sin red'));
    await expect(flow.pay()).rejects.toThrow('sin red');
    expect(deps.reject).not.toHaveBeenCalled();
  });

  it('al reintentar verifica el pago enviado en vez de cobrar otra vez', async () => {
    const { flow, deps } = setup();
    deps.confirm.mockRejectedValueOnce(new Error('API caída'));
    await expect(flow.pay()).rejects.toThrow('API caída');
    await flow.pay();
    expect(deps.sign).toHaveBeenCalledTimes(1);
  });

  it('vuelve a firmar solo cuando la transacción ya venció', async () => {
    const { flow, deps, clock } = setup();
    deps.confirm.mockRejectedValueOnce(new Error('no existe'));
    await expect(flow.pay()).rejects.toThrow();
    deps.confirm.mockRejectedValueOnce(new Error('no existe'));
    clock.time = 181_000;
    await flow.pay();
    expect(deps.sign).toHaveBeenCalledTimes(2);
  });
});
