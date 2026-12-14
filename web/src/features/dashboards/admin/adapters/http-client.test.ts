import { describe, expect, it, vi } from 'vitest';
import { createHttpAdminApis } from './http-admin-api';
import { HttpError, UnauthorizedError, createHttpClient, toQueryString } from './http-client';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe('cliente HTTP del admin', () => {
  it('arma la query ignorando valores vacíos', () => {
    expect(toQueryString({ status: 'PENDIENTE', projectId: undefined })).toBe('?status=PENDIENTE');
    expect(toQueryString({})).toBe('');
  });

  it('envía los filtros booleanos solo cuando son verdaderos', () => {
    expect(toQueryString({ unassigned: true, status: 'RECIBIDA' })).toBe('?unassigned=true&status=RECIBIDA');
    expect(toQueryString({ unassigned: false })).toBe('');
  });

  it('envía la cookie de sesión y el cuerpo JSON', async () => {
    const fetchFn = vi.fn(async () => json({ email: 'a@b.co' }));
    await createHttpClient('/api', fetchFn).post('/admin/login', { email: 'a@b.co' });
    expect(fetchFn).toHaveBeenCalledWith('/api/admin/login', expect.objectContaining({ method: 'POST', credentials: 'include' }));
  });

  it('401 lanza UnauthorizedError y getSession devuelve null', async () => {
    const http = createHttpClient('/api', vi.fn(async () => json({}, 401)));
    await expect(http.get('/x')).rejects.toBeInstanceOf(UnauthorizedError);
    expect(await createHttpAdminApis(http).auth.getSession()).toBeNull();
  });

  it('otros errores lanzan HttpError con el estado', async () => {
    const http = createHttpClient('/api', vi.fn(async () => json({}, 500)));
    await expect(http.get('/x')).rejects.toMatchObject({ status: 500 });
    await expect(http.get('/x')).rejects.toBeInstanceOf(HttpError);
  });

  it('usa los endpoints documentados para reasignar y filtrar', async () => {
    const fetchFn = vi.fn(async () => json([]));
    const api = createHttpAdminApis(createHttpClient('/api', fetchFn));
    await api.donations.list({ status: 'RECIBIDA' });
    await api.donations.assignProject('d-1', 'p-2');
    const urls = (fetchFn.mock.calls as unknown as [string, RequestInit][]).map(([url, init]) => `${init.method} ${url}`);
    expect(urls).toEqual(['GET /api/admin/donations?status=RECIBIDA', 'PUT /api/admin/donations/d-1/project']);
  });

  it('usa los endpoints de reparto, desconfirmación y rechazo', async () => {
    const fetchFn = vi.fn(async () => json({}));
    const api = createHttpAdminApis(createHttpClient('/api', fetchFn));
    await api.donations.allocate('d-1', { projectId: 'salarios', amountXlm: '5' });
    await api.donations.unconfirm('d-1');
    await api.donations.reject('d-1');
    const calls = fetchFn.mock.calls as unknown as [string, RequestInit][];
    expect(calls.map(([url, init]) => `${init.method} ${url}`)).toEqual([
      'POST /api/admin/donations/d-1/allocations',
      'POST /api/admin/donations/d-1/unconfirm',
      'POST /api/admin/donations/d-1/reject',
    ]);
    expect(JSON.parse(String(calls[0][1].body))).toEqual({ projectId: 'salarios', amountXlm: '5' });
  });
});
