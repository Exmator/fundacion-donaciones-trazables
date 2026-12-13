import { describe, expect, it, vi } from 'vitest';
import type { CertificateContent } from '../domain/certificate';
import { CoinbaseRateProvider } from '../infrastructure/coinbase-rate';
import { openDatabase } from '../infrastructure/db/database';
import { SqliteCertificateRepository } from '../infrastructure/db/sqlite-certificate-repository';
import { SqliteDonationRepository } from '../infrastructure/db/sqlite-donation-repository';
import { readFoundationSettings } from '../infrastructure/foundation-settings';
import { PdfCertificateRenderer } from '../infrastructure/pdf-certificate-renderer';
import { IssueCertificate } from './issue-certificate';
import { RegisterDonation } from './register-donation';

const clock = { now: () => new Date('2026-12-13T15:00:00Z') };

async function setup() {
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
  const rates = { getXlmCop: vi.fn(async () => ({ rate: 438.14, isFallback: false })) };
  const renderer = { render: vi.fn(async (_content: CertificateContent) => new Uint8Array([1])) };
  const issue = new IssueCertificate(donations, certificates, rates, renderer, readFoundationSettings({}), clock);
  const receive = () => donations.markReceived(id, 'a'.repeat(64), '2026-12-13T14:59:00Z');
  return { id, donations, certificates, rates, renderer, issue, receive };
}

describe('certificado de donación (HU-07)', () => {
  it('incluye donante, fundación, donación, firmas y la leyenda de testnet', async () => {
    const { id, issue, receive, renderer } = await setup();
    await receive();
    await expect(issue.execute(id)).resolves.toEqual({ number: 'DC-2026-000001', status: 'GENERADO' });
    const content = renderer.render.mock.calls[0][0];
    const text = JSON.stringify(content);
    for (const expected of ['Persona de Prueba', '1000000001', 'Persona natural', 'ESAL', '10 XLM',
      '$ 4.381 COP', '438,14 COP por XLM', 'a'.repeat(64), 'Programa Donación monetaria', '(dato de prueba)']) {
      expect(text).toContain(expected);
    }
    expect(content.signatures).toHaveLength(2);
    expect(content.legend).toBe('Sin validez tributaria (testnet)');
  });

  it('se genera una sola vez y conserva la tasa usada', async () => {
    const { id, issue, receive, renderer, rates, donations, certificates } = await setup();
    await receive();
    expect(await certificates.listPendingDonationIds()).toEqual([id]);
    await issue.execute(id);
    await issue.execute(id);
    expect(renderer.render).toHaveBeenCalledTimes(1);
    expect(rates.getXlmCop).toHaveBeenCalledTimes(1);
    expect(await donations.findValuation(id)).toEqual({ copRate: 438.14, valueCop: 4381, isFallback: false });
    expect(await certificates.listPendingDonationIds()).toEqual([]);
  });

  it('no genera certificado si la donación no se ha recibido', async () => {
    const { id, issue } = await setup();
    await expect(issue.execute(id)).rejects.toThrow();
  });

  it('usa la tasa de respaldo si la API falla', async () => {
    const provider = new CoinbaseRateProvider(440, async () => {
      throw new Error('sin red');
    });
    await expect(provider.getXlmCop()).resolves.toEqual({ rate: 440, isFallback: true });
  });

  it('produce un archivo PDF', async () => {
    const pdf = await new PdfCertificateRenderer().render({
      title: 'Certificado',
      number: 'DC-2026-000001',
      sections: [{ heading: 'Donante', rows: [['Nombre', 'Ñandú']] }],
      signatures: [{ name: 'Firma', role: 'Rol' }],
      legend: 'Prueba',
    });
    expect(Buffer.from(pdf).subarray(0, 5).toString()).toBe('%PDF-');
  });
});
