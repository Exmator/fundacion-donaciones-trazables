import Fastify from 'fastify';
import { describe, expect, it } from 'vitest';
import { AllocateDonation } from '../application/allocate-donation';
import { ManageProjects } from '../application/manage-projects';
import { RegisterDonation } from '../application/register-donation';
import { RuleError } from '../domain/errors';
import { openDatabase } from '../infrastructure/db/database';
import { SqliteAdminReadModel } from '../infrastructure/db/sqlite-admin-read-model';
import { SqliteAllocationRepository } from '../infrastructure/db/sqlite-allocation-repository';
import { SqliteDonationRepository } from '../infrastructure/db/sqlite-donation-repository';
import { SqliteProjectRepository } from '../infrastructure/db/sqlite-project-repository';
import { SessionAuth } from '../infrastructure/session-auth';
import { adminRoutes } from './admin-routes';

const CREDENTIALS = { email: 'admin@fundacion.test', password: 'clave-de-prueba' };
const clock = { now: () => new Date('2026-12-13T15:00:00Z') };

async function setup(credentials: { email?: string; password?: string } = CREDENTIALS) {
  const db = openDatabase(':memory:');
  const donations = new SqliteDonationRepository(db);
  const { id } = await new RegisterDonation(donations, clock).execute({
    name: 'Persona de Prueba',
    documentId: '1000000001',
    personType: 'NATURAL',
    email: 'prueba@example.com',
    amountXlm: '10',
  });
  await donations.markReceived(id, 'a'.repeat(64), clock.now().toISOString());
  const data = new SqliteAdminReadModel(db);
  const app = Fastify();
  app.setErrorHandler((error, _request, reply) =>
    reply.code(error instanceof RuleError ? 422 : 500).send({ message: (error as Error).message }),
  );
  adminRoutes(app, {
    auth: new SessionAuth(credentials),
    data,
    allocate: new AllocateDonation(data, new SqliteAllocationRepository(db), clock),
    projects: new ManageProjects(new SqliteAdminReadModel(db), new SqliteProjectRepository(db)),
    sendCertificate: { execute: async () => ({ number: '', status: 'ENVIADO' as const }) },
  });
  const login = (password = CREDENTIALS.password) =>
    app.inject({ method: 'POST', url: '/api/admin/login', payload: { email: CREDENTIALS.email, password } });
  const signedIn = async () => {
    const cookie = String((await login()).headers['set-cookie']).split(';')[0];
    return {
      get: (url: string) => app.inject({ method: 'GET', url, headers: { cookie } }),
      post: (url: string, payload?: object) => app.inject({ method: 'POST', url, headers: { cookie }, payload }),
    };
  };
  const allocationsUrl = `/api/admin/donations/${id}/allocations`;
  return { app, id, login, signedIn, allocationsUrl };
}

describe('sesión del administrador (HU-16)', () => {
  it.each(['/api/admin/donations', '/api/admin/donors', '/api/admin/projects', '/api/admin/projects/summary'])(
    'sin sesión %s responde 401 y no muestra datos',
    async (url) => {
      const { app } = await setup();
      const response = await app.inject({ method: 'GET', url });
      expect(response.statusCode).toBe(401);
      expect(response.body).not.toContain('Persona de Prueba');
    },
  );

  it('entrega una cookie HttpOnly y cierra la sesión', async () => {
    const { login, signedIn } = await setup();
    expect(String((await login()).headers['set-cookie'])).toMatch(/HttpOnly; SameSite=Strict/);
    const admin = await signedIn();
    expect((await admin.get('/api/admin/session')).json()).toEqual({ email: CREDENTIALS.email });
    expect((await admin.post('/api/admin/logout')).statusCode).toBe(204);
    expect((await admin.get('/api/admin/session')).statusCode).toBe(401);
  });

  it('bloquea tras varias contraseñas erradas', async () => {
    const { login } = await setup();
    for (let i = 0; i < 5; i++) expect((await login('mala')).statusCode).toBe(401);
    expect((await login()).statusCode).toBe(429);
  });

  it('no deja entrar si no hay credenciales configuradas', async () => {
    const { login } = await setup({});
    expect((await login()).statusCode).toBe(401);
  });
});

describe('listado y reparto (HU-17 y HU-24)', () => {
  it('lista las donaciones con los datos del donante', async () => {
    const { signedIn } = await setup();
    const [donation] = (await (await signedIn()).get('/api/admin/donations')).json();
    expect(donation).toMatchObject({ status: 'RECIBIDA', amountXlm: '10', allocations: [] });
    expect(donation.donor.name).toBe('Persona de Prueba');
  });

  it('reparte, guarda quién lo hizo y actualiza el resumen', async () => {
    const { signedIn, allocationsUrl } = await setup();
    const admin = await signedIn();
    const response = await admin.post(allocationsUrl, { projectId: 'salarios', amountXlm: '4' });
    expect(response.json().allocations[0]).toMatchObject({ amountXlm: '4', allocatedBy: CREDENTIALS.email });
    const summary = (await admin.get('/api/admin/projects/summary')).json();
    expect(summary.unassigned.amountXlm).toBe('6');
    expect(summary.projects.find((p: { projectId: string }) => p.projectId === 'salarios').total.amountXlm).toBe('4');
  });

  it('no reparte más de lo donado, ni con peticiones simultáneas', async () => {
    const { signedIn, allocationsUrl } = await setup();
    const admin = await signedIn();
    const send = () => admin.post(allocationsUrl, { projectId: 'salarios', amountXlm: '6' });
    const codes = (await Promise.all([send(), send()])).map((r) => r.statusCode).sort();
    expect(codes).toEqual([200, 422]);
  });
});
