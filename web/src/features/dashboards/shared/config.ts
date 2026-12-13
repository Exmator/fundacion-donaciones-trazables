import { STELLAR_TESTNET_EXPLORER } from './format/text';

export interface DashboardsConfig {
  foundationPublicKey: string;
  horizonUrl: string;
  explorerBaseUrl: string;
  programName: string;
  adminApiBaseUrl: string;
}

const STELLAR_PUBLIC_KEY = /^G[A-Z2-7]{55}$/;

/** Recibe el objeto de variables de entorno (en Vite: import.meta.env). */
export function readDashboardsConfig(env: Record<string, string | undefined>): DashboardsConfig {
  const key = env.VITE_FOUNDATION_PUBLIC_KEY?.trim() ?? '';
  if (!STELLAR_PUBLIC_KEY.test(key)) {
    throw new Error(
      'VITE_FOUNDATION_PUBLIC_KEY debe ser una clave pública de Stellar (empieza con G y tiene 56 caracteres)',
    );
  }
  return {
    foundationPublicKey: key,
    horizonUrl: env.VITE_HORIZON_URL ?? 'https://horizon-testnet.stellar.org',
    explorerBaseUrl: env.VITE_EXPLORER_URL ?? STELLAR_TESTNET_EXPLORER,
    programName: env.VITE_PROGRAM_NAME ?? 'Donación monetaria',
    adminApiBaseUrl: env.VITE_API_URL ?? '/api',
  };
}
