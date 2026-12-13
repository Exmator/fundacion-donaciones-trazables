import { describe, expect, it } from 'vitest';
import { readDashboardsConfig } from './config';

const KEY = `G${'A'.repeat(55)}`;

describe('readDashboardsConfig', () => {
  it('usa valores por defecto de testnet', () => {
    const config = readDashboardsConfig({ VITE_FOUNDATION_PUBLIC_KEY: KEY });
    expect(config.horizonUrl).toBe('https://horizon-testnet.stellar.org');
    expect(config.programName).toBe('Donación monetaria');
  });

  it('falla si la clave pública falta o es inválida', () => {
    expect(() => readDashboardsConfig({})).toThrow(/VITE_FOUNDATION_PUBLIC_KEY/);
    expect(() => readDashboardsConfig({ VITE_FOUNDATION_PUBLIC_KEY: 'S123' })).toThrow();
  });
});
