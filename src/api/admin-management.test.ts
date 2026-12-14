import Fastify from 'fastify';
import { describe, expect, it, vi } from 'vitest';
import { AllocateDonation } from '../application/allocate-donation';
import { ManageProjects } from '../application/manage-projects';
import type { MailMessage } from '../application/ports';
import { RegisterDonation } from '../application/register-donation';
import { SendCertificate } from '../application/send-certificate';
import { ConflictError, NotFoundError, RuleError } from '../domain/errors';
import { openDatabase } from '../infrastructure/db/database';
import { SqliteAdminReadModel } from '../infrastructure/db/sqlite-admin-read-model';
import { SqliteAllocationRepository } from '../infrastructure/db/sqlite-allocation-repository';
import { SqliteCertificateRepository } from '../infrastructure/db/sqlite-certificate-repository';
import { SqliteDonationRepository } from '../infrastructure/db/sqlite-donation-repository';
import { SqliteProjectRepository } from '../infrastructure/db/sqlite-project-repository';
import { SessionAuth } from '../infrastructure/session-auth';
import { adminRoutes } from './admin-routes';

const clock = { now: () => new Date('2026-12-13T15:00:00Z') };
const STATUS = new Map<unknown, number>([[NotFoundError, 404], [ConflictError, 409], [RuleError, 422]]);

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
  const data = new SqliteAdminReadModel(db);
  const mailer = { send: vi.fn(async (_message: MailMessage) => ({ ok: true })) };
  const app = Fastify();
  app.setErrorHandler((error, _request, reply) =>
    reply.code(STATUS.get((error as Error).constructor) ?? 500).send({ message: (error as Error).message }),
  );
  adminRoutes(app, {
    auth: new SessionAuth({ email: 'a@b.test', password: 'clave' }),
    data,
    allocate: new AllocateDonation(data, new SqliteAllocationRepository(db), clock),
    projects: new ManageProjects(data, new SqliteProjectRepository(db)),
    sendCertificate: new SendCertificate(donations, certificates, mailer, clock),
  });
  const login = await app.inject({
    method: 'POST',
    url: '/api/admin/login',
    payload: { email: 'a@b.test', password: 'clave' },
  });
  const cookie = String(login.headers['set-cookie']).split(';')[0];
  const call = (method: 'GET' | 'POST' | 'PUT' | 'PATCH', url: string, payload?: object) =>
    app.inject({ method, url: `/api/admin${url}`, headers: { cookie }, payload });
  return { app, id, call, donations, certificates, mailer };
}

const NEW_PROJECT = { name: 'Biblioteca', description: 'Libros para los talleres.', acceptedTypes: ['DINERO'] };

describe('gestión de proyectos (HU-23)', () => {
  it('crea, edita y desactiva un proyecto', async () => {
    const { call } = await setup();
    const created = (await call('POST', '/projects', NEW_PROJECT)).json();
    expect(created).toMatchObject({ programId: 'DM', active: true, name: 'Biblioteca' });
    const edited = await call('PUT', `/projects/${created.id}`, { ...NEW_PROJECT, name: 'Biblioteca infantil' });
    expect(edited.json().name).toBe('Biblioteca infantil');
    await call('PATCH', `/projects/${created.id}/active`, { active: false });
    const list = (await call('GET', '/projects')).json();
    expect(list).toHaveLength(7);
    expect(list.at(-1)).toMatchObject({ name: 'Biblioteca infantil', active: false });
  });

  it('no desactiva un proyecto con dinero asignado y explica por qué', async () => {
    const { id, call, donations } = await setup();
    await donations.markReceived(id, 'a'.repeat(64), clock.now().toISOString());
    await call('POST', `/donations/${id}/allocations`, { projectId: 'salarios', amountXlm: '1' });
    const response = await call('PATCH', '/projects/salarios/active', { active: false });
    expect(response.statusCode).toBe(422);
    expect(response.json().message).toBe('No se puede desactivar un proyecto con dinero asignado');
    const list: { id: string; active: boolean }[] = (await call('GET', '/projects')).json();
    expect(list.find((p) => p.id === 'salarios')?.active).toBe(true);
  });

  it('rechaza datos incompletos y proyectos inexistentes', async () => {
    const { call } = await setup();
    const invalid = await call('POST', '/projects', { name: 'a', description: '', acceptedTypes: ['OTRO'] });
    expect(invalid.statusCode).toBe(422);
    expect((await call('PUT', '/projects/no-existe', NEW_PROJECT)).statusCode).toBe(404);
  });

  it('exige sesión para cambiar proyectos', async () => {
    const { app } = await setup();
    const response = await app.inject({ method: 'POST', url: '/api/admin/projects', payload: NEW_PROJECT });
    expect(response.statusCode).toBe(401);
  });
});

describe('reenvío del certificado (HU-21)', () => {
  it('vuelve a enviar uno ya enviado', async () => {
    const { id, call, certificates, mailer } = await setup();
    await certificates.reserve(id);
    await certificates.saveGenerated(id, 'DC-2026-000001', new Uint8Array([1]), clock.now().toISOString());
    await call('POST', `/donations/${id}/certificate/resend`, {});
    const response = await call('POST', `/donations/${id}/certificate/resend`, {});
    expect(response.json()).toMatchObject({ id, certificateStatus: 'ENVIADO' });
    expect(mailer.send).toHaveBeenCalledTimes(2);
  });

  it('no reenvía si aún no existe', async () => {
    const { id, call, mailer } = await setup();
    expect((await call('POST', `/donations/${id}/certificate/resend`, {})).statusCode).toBe(409);
    expect(mailer.send).not.toHaveBeenCalled();
  });
});

describe('acciones de donaciones no monetarias (HU-22)', () => {
  it.each(['received', 'unconfirm', 'reject'])('%s no aplica al dinero', async (action) => {
    const { id, call } = await setup();
    expect((await call('POST', `/donations/${id}/${action}`, {})).statusCode).toBe(409);
    expect((await call('GET', '/donations')).json()[0].status).toBe('PENDIENTE');
  });
});
