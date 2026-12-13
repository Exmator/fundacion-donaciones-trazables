import { describe, expect, it } from 'vitest';
import { buildServer } from './server';

describe('API', () => {
  it('responde el chequeo de salud', async () => {
    const response = await buildServer().inject({ method: 'GET', url: '/api/health' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ok: true });
  });
});
