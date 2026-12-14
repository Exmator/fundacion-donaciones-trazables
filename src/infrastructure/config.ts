const TESTNET_PASSPHRASE = 'Test SDF Network ; September 2015';

export interface AppConfig {
  port: number;
  dbPath: string;
  foundationPublicKey: string;
  networkPassphrase: string;
  fallbackCopRate: number;
  admin: { email?: string; password?: string };
  smtp: { host: string; port: number; user?: string; pass?: string; from: string };
  horizonUrl: string;
}

/** Lee las variables de entorno; una variable vacía cuenta como ausente. */
export function readConfig(env: Record<string, string | undefined>): AppConfig {
  const value = (name: string): string | undefined => env[name]?.trim() || undefined;
  return {
    port: Number(value('PORT') ?? 3000),
    dbPath: value('DB_PATH') ?? 'data/donaclaro.db',
    foundationPublicKey: value('FOUNDATION_PUBLIC_KEY') ?? value('VITE_FOUNDATION_PUBLIC_KEY') ?? '',
    horizonUrl: value('HORIZON_URL') ?? value('VITE_HORIZON_URL') ?? 'https://horizon-testnet.stellar.org',
    networkPassphrase: TESTNET_PASSPHRASE, // el MVP solo opera en testnet
    fallbackCopRate: Number(value('XLM_COP_RATE') ?? 440),
    admin: { email: value('ADMIN_EMAIL'), password: value('ADMIN_PASSWORD') },
    smtp: {
      host: value('SMTP_HOST') ?? 'localhost',
      port: Number(value('SMTP_PORT') ?? 1025),
      user: value('SMTP_USER'),
      pass: value('SMTP_PASS'),
      from: value('MAIL_FROM') ?? 'DonaClaro <certificados@donaclaro.test>',
    },
  };
}
