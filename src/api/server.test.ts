import { describe, expect, it } from 'vitest';
import { RegisterDonation } from '../application/register-donation';
import { openDatabase } from '../infrastructure/db/database';
import { SqliteDonationRepository } from '../infrastructure/db/sqlite-donation-repository';
import { buildServer } from './server';

function testServer() {
  const repository = new SqliteDonationRepository(openDatabase(':memory:'));
  return buildServer({ register: new RegisterDonation(repository, { now: () => new Date() }) });
}

describe('API', () => {
  it('responde el chequeo de salud', async () => {
    const response = await testServer().inject({ method: 'GET', url: '/api/health' });
    expect(response.json()).toEqual({ ok: true });
  });

  it('registra una donación sin devolver datos personales', async () => {
    const response = await testServer().inject({
      method: 'POST',
      url: '/api/donations',
      payload: {
        name: 'Persona de Prueba',
        documentId: '1000000001',
        personType: 'NATURAL',
        email: 'prueba@example.com',
        amountXlm: '5',
      },
    });
    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ status: 'PENDIENTE', amountXlm: '5' });
    expect(response.body).not.toContain('prueba@example.com');
    expect(response.body).not.toContain('1000000001');
  });

  it('responde 400 con los errores por campo', async () => {
    const response = await testServer().inject({ method: 'POST', url: '/api/donations', payload: {} });
    expect(response.statusCode).toBe(400);
    expect(response.json().errors.email).toBeDefined();
  });
});
