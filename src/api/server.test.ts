import { describe, expect, it } from 'vitest';
import { AllocateDonation } from '../application/allocate-donation';
import { ManageProjects } from '../application/manage-projects';
import { ConfirmMoneyDonation } from '../application/confirm-money-donation';
import { GetPublicProjects } from '../application/get-public-projects';
import { RegisterDonation } from '../application/register-donation';
import { RejectDonation } from '../application/reject-donation';
import { openDatabase } from '../infrastructure/db/database';
import { SqliteAdminReadModel } from '../infrastructure/db/sqlite-admin-read-model';
import { SqliteAllocationRepository } from '../infrastructure/db/sqlite-allocation-repository';
import { SessionAuth } from '../infrastructure/session-auth';
import { SqliteDonationRepository } from '../infrastructure/db/sqlite-donation-repository';
import { SqliteProjectRepository } from '../infrastructure/db/sqlite-project-repository';
import { buildServer } from './server';

const DONATION = {
  name: 'Persona de Prueba',
  documentId: '1000000001',
  personType: 'NATURAL',
  email: 'prueba@example.com',
  amountXlm: '5',
};

function testServer(pdf: Uint8Array | null = null) {
  const db = openDatabase(':memory:');
  const donations = new SqliteDonationRepository(db);
  const chain = { getPayments: async () => [], listRecentPayments: async () => [] };
  return buildServer({
    register: new RegisterDonation(donations, { now: () => new Date() }),
    confirm: new ConfirmMoneyDonation(donations, chain, `G${'F'.repeat(55)}`),
    reject: new RejectDonation(donations),
    sendCertificate: { execute: async () => ({ number: 'DC-2026-000001', status: 'ENVIADO' as const }) },
    donations,
    publicProjects: new GetPublicProjects(new SqliteAdminReadModel(db)),
    admin: {
      auth: new SessionAuth({}),
      data: new SqliteAdminReadModel(db),
      allocate: new AllocateDonation(new SqliteAdminReadModel(db), new SqliteAllocationRepository(db), { now: () => new Date() }),
      projects: new ManageProjects(new SqliteAdminReadModel(db), new SqliteProjectRepository(db)),
      sendCertificate: { execute: async () => ({ number: '', status: 'ENVIADO' as const }) },
    },
    certificates: {
      findByDonationId: async () => (pdf ? { number: 'DC-2026-000001', status: 'ENVIADO' as const } : null),
      findPdf: async () => pdf,
    },
    payment: { destination: `G${'F'.repeat(55)}`, horizonUrl: 'http://horizon', networkPassphrase: 'test' },
  });
}

describe('API', () => {
  it('responde el chequeo de salud', async () => {
    const response = await testServer().inject({ method: 'GET', url: '/api/health' });
    expect(response.json()).toEqual({ ok: true });
  });

  it('registra una donación sin devolver datos personales', async () => {
    const response = await testServer().inject({ method: 'POST', url: '/api/donations', payload: DONATION });
    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ status: 'PENDIENTE', amountXlm: '5' });
    expect(response.json().payment.destination).toMatch(/^G/);
    expect(response.body).not.toContain('prueba@example.com');
    expect(response.body).not.toContain('1000000001');
  });

  it('entrega el certificado en PDF solo cuando ya existe', async () => {
    const url = '/api/donations/una-donacion/certificate';
    expect((await testServer().inject({ method: 'GET', url })).statusCode).toBe(404);
    const response = await testServer(new TextEncoder().encode('%PDF-prueba')).inject({ method: 'GET', url });
    expect(response.headers['content-type']).toBe('application/pdf');
    expect(response.headers['content-disposition']).toContain('certificado-DC-2026-000001.pdf');
    expect(response.body).toBe('%PDF-prueba');
  });

  it('responde 400 con los errores por campo', async () => {
    const response = await testServer().inject({ method: 'POST', url: '/api/donations', payload: {} });
    expect(response.statusCode).toBe(400);
    expect(response.json().errors.email).toBeDefined();
  });

  it('responde 422 si el pago no está en la cadena y 404 si no existe la donación', async () => {
    const app = testServer();
    const created = await app.inject({ method: 'POST', url: '/api/donations', payload: DONATION });
    const confirm = (id: string) =>
      app.inject({ method: 'POST', url: `/api/donations/${id}/confirm`, payload: { txHash: 'a'.repeat(64) } });
    expect((await confirm(created.json().id)).statusCode).toBe(422);
    expect((await confirm('no-existe')).statusCode).toBe(404);
  });
});
