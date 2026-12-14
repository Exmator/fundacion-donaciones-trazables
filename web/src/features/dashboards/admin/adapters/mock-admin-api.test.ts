import { describe, expect, it } from 'vitest';
import { UnauthorizedError } from './http-client';
import { MOCK_ADMIN_EMAIL, MOCK_ADMIN_PASSWORD, createMockAdminApis } from './mock-admin-api';

async function signedIn() {
  const api = createMockAdminApis();
  await api.auth.login({ email: MOCK_ADMIN_EMAIL, password: MOCK_ADMIN_PASSWORD });
  return api;
}

describe('mock del administrador', () => {
  it('sin sesión no entrega ningún dato', async () => {
    const api = createMockAdminApis();
    expect(await api.auth.getSession()).toBeNull();
    await expect(api.donations.list()).rejects.toBeInstanceOf(UnauthorizedError);
    await expect(api.donors.list()).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('rechaza credenciales incorrectas', async () => {
    await expect(createMockAdminApis().auth.login({ email: 'x@y.co', password: 'no' })).rejects.toThrow();
  });

  it('reasignar registra el cambio y respeta los tipos aceptados', async () => {
    const api = await signedIn();
    const moved = await api.donations.assignProject('d-001', 'p-comedor');
    expect(moved.projectName).toBe('Comedor comunitario');
    expect(await api.donations.assignmentHistory('d-001')).toHaveLength(1);
    await expect(api.donations.assignProject('d-004', 'p-dinero')).rejects.toThrow(/no acepta/);
    await expect(api.donations.assignProject('d-001', 'p-antiguo')).rejects.toThrow();
  });

  it('marcar recibida funciona para especie, no para dinero', async () => {
    const api = await signedIn();
    expect((await api.donations.markReceived('d-004')).status).toBe('RECIBIDA');
    await expect(api.donations.markReceived('d-003')).rejects.toThrow();
  });

  it('reenviar certificado deja el estado en enviado', async () => {
    const api = await signedIn();
    expect((await api.donations.resendCertificate('d-005')).certificateStatus).toBe('ENVIADO');
  });

  it('reparte una donación recibida y descuenta el saldo', async () => {
    const api = await signedIn();
    const after = await api.donations.allocate('d-008', { projectId: 'p-dinero', amountXlm: '10' });
    expect(after.allocations).toHaveLength(1);
    await expect(api.donations.allocate('d-008', { projectId: 'p-dinero', amountXlm: '25' })).rejects.toThrow(/supera/);
    await api.donations.allocate('d-008', { projectId: 'p-dinero', amountXlm: '20' });
    expect((await api.donations.list({ unassigned: true })).map((d) => d.id)).toEqual(['d-002']);
  });

  it('no reparte donaciones pendientes', async () => {
    const api = await signedIn();
    await expect(api.donations.allocate('d-003', { projectId: 'p-dinero', amountXlm: '5' })).rejects.toThrow(/recibidas/);
  });

  it('desconfirma y rechaza solo donaciones no monetarias', async () => {
    const api = await signedIn();
    expect(await api.donations.unconfirm('d-005')).toMatchObject({ status: 'PENDIENTE', receivedAt: null, certificateStatus: 'ANULADO' });
    expect((await api.donations.reject('d-004')).status).toBe('RECHAZADA');
    await expect(api.donations.reject('d-003')).rejects.toThrow();
    await expect(api.donations.unconfirm('d-001')).rejects.toThrow();
  });

  it('resume lo repartido, lo que falta y lo pendiente', async () => {
    const summary = await (await signedIn()).projects.summarizeAllocations();
    expect(summary.unassigned.count).toBe(2);
    expect(summary.pending.count).toBe(3);
  });

  it('crea y desactiva proyectos', async () => {
    const api = await signedIn();
    const created = await api.projects.save({ name: 'Huerta', description: 'Verduras', acceptedTypes: ['ESPECIE'] });
    expect(created.active).toBe(true);
    expect((await api.projects.setActive(created.id, false)).active).toBe(false);
    await expect(api.projects.save({ name: '', description: '', acceptedTypes: [] })).rejects.toThrow();
  });
});
