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

  it('crea y desactiva proyectos', async () => {
    const api = await signedIn();
    const created = await api.projects.save({ name: 'Huerta', description: 'Verduras', acceptedTypes: ['ESPECIE'] });
    expect(created.active).toBe(true);
    expect((await api.projects.setActive(created.id, false)).active).toBe(false);
    await expect(api.projects.save({ name: '', description: '', acceptedTypes: [] })).rejects.toThrow();
  });
});
