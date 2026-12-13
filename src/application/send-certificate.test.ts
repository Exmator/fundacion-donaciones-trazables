import { describe, expect, it, vi } from 'vitest';
import { ConflictError } from '../domain/errors';
import { openDatabase } from '../infrastructure/db/database';
import { SqliteCertificateRepository } from '../infrastructure/db/sqlite-certificate-repository';
import { SqliteDonationRepository } from '../infrastructure/db/sqlite-donation-repository';
import type { MailMessage } from './ports';
import { RegisterDonation } from './register-donation';
import { SendCertificate } from './send-certificate';

const clock = { now: () => new Date('2026-12-13T15:00:00Z') };

async function setup({ generated = true } = {}) {
  const db = openDatabase(':memory:');
  const donations = new SqliteDonationRepository(db);
  const certificates = new SqliteCertificateRepository(db);
  const { id } = await new RegisterDonation(donations, clock).execute({
    name: 'Persona de Prueba',
    documentId: '1000000001',
    personType: 'NATURAL',
    email: 'prueba@example.com',
    amountXlm: '10',
  });
  if (generated) {
    await certificates.reserve(id);
    await certificates.saveGenerated(id, 'DC-2026-000001', new Uint8Array([1, 2]), clock.now().toISOString());
  }
  const mailer = { send: vi.fn(async (_message: MailMessage): Promise<{ ok: boolean }> => ({ ok: true })) };
  return { id, certificates, mailer, send: new SendCertificate(donations, certificates, mailer, clock) };
}

describe('envío del certificado (HU-08)', () => {
  it('envía el PDF al correo del donante y queda como enviado', async () => {
    const { id, send, mailer, certificates } = await setup();
    await expect(send.execute(id)).resolves.toMatchObject({ status: 'ENVIADO' });
    const message = mailer.send.mock.calls[0][0];
    expect(message.to).toBe('prueba@example.com');
    expect(message.attachments[0]).toMatchObject({ filename: 'certificado-DC-2026-000001.pdf' });
    expect((await certificates.findByDonationId(id))?.status).toBe('ENVIADO');
  });

  it('no lo envía dos veces, ni en paralelo ni después', async () => {
    const { id, send, mailer } = await setup();
    await Promise.all([send.execute(id), send.execute(id)]);
    await send.execute(id);
    expect(mailer.send).toHaveBeenCalledTimes(1);
  });

  it('registra el fallo y permite reintentar', async () => {
    const { id, send, mailer, certificates } = await setup();
    mailer.send.mockRejectedValueOnce(new Error('SMTP caído'));
    await expect(send.execute(id)).resolves.toMatchObject({ status: 'FALLIDO' });
    expect(await certificates.listUnsentDonationIds(5)).toEqual([id]);
    await expect(send.execute(id)).resolves.toMatchObject({ status: 'ENVIADO' });
    expect(await certificates.listUnsentDonationIds(5)).toEqual([]);
  });

  it('deja de reintentar solo al agotar los intentos', async () => {
    const { id, send, mailer, certificates } = await setup();
    mailer.send.mockResolvedValue({ ok: false });
    await send.execute(id);
    await send.execute(id);
    expect(await certificates.listUnsentDonationIds(2)).toEqual([]);
  });

  it('no envía nada si el certificado no existe', async () => {
    const { id, send, mailer } = await setup({ generated: false });
    await expect(send.execute(id)).rejects.toThrow(ConflictError);
    expect(mailer.send).not.toHaveBeenCalled();
  });
});
