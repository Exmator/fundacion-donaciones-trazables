// Punto de composición: aquí se crean los adaptadores y se inyectan a los casos de uso.
import { buildServer } from './api/server';
import { ConfirmMoneyDonation } from './application/confirm-money-donation';
import { IssueCertificate } from './application/issue-certificate';
import { ReconcilePayments } from './application/reconcile-payments';
import { RegisterDonation } from './application/register-donation';
import { RejectDonation } from './application/reject-donation';
import { CoinbaseRateProvider } from './infrastructure/coinbase-rate';
import { readConfig } from './infrastructure/config';
import { openDatabase } from './infrastructure/db/database';
import { SqliteCertificateRepository } from './infrastructure/db/sqlite-certificate-repository';
import { SqliteDonationRepository } from './infrastructure/db/sqlite-donation-repository';
import { readFoundationSettings } from './infrastructure/foundation-settings';
import { HorizonGateway } from './infrastructure/horizon-gateway';
import { PdfCertificateRenderer } from './infrastructure/pdf-certificate-renderer';

const WATCH_EVERY_MS = 15_000;

const config = readConfig(process.env);
if (!/^G[A-Z2-7]{55}$/.test(config.foundationPublicKey)) {
  throw new Error('Falta VITE_FOUNDATION_PUBLIC_KEY en .env (créala con: npm run testnet:account)');
}

const clock = { now: () => new Date() };
const db = openDatabase(config.dbPath);
const donations = new SqliteDonationRepository(db);
const certificates = new SqliteCertificateRepository(db);
const chain = new HorizonGateway(config.horizonUrl);
const issueCertificate = new IssueCertificate(
  donations,
  certificates,
  new CoinbaseRateProvider(config.fallbackCopRate),
  new PdfCertificateRenderer(),
  readFoundationSettings(process.env),
  clock,
);

// Evento "donación recibida": no bloquea la respuesta; si falla, el vigilante reintenta.
function onReceived(donationId: string): void {
  issueCertificate.execute(donationId).catch((error) => app.log.error(error, 'No se pudo generar el certificado'));
}

const reconcile = new ReconcilePayments(donations, chain, config.foundationPublicKey, onReceived);

const app = buildServer(
  {
    register: new RegisterDonation(donations, clock),
    confirm: new ConfirmMoneyDonation(donations, chain, config.foundationPublicKey, onReceived),
    reject: new RejectDonation(donations),
    donations,
    certificates,
    payment: {
      destination: config.foundationPublicKey,
      horizonUrl: config.horizonUrl,
      networkPassphrase: config.networkPassphrase,
    },
  },
  { logger: true },
);

// Se programa la siguiente revisión al terminar la anterior, para que no se solapen.
async function watch(): Promise<void> {
  try {
    const confirmed = await reconcile.execute();
    if (confirmed > 0) app.log.info(`Pagos confirmados desde la cadena: ${confirmed}`);
  } catch (error) {
    app.log.warn(error, 'No se pudo revisar Horizon');
  }
  try {
    for (const id of await certificates.listPendingDonationIds()) await issueCertificate.execute(id);
  } catch (error) {
    app.log.warn(error, 'No se pudieron generar certificados pendientes');
  }
  setTimeout(watch, WATCH_EVERY_MS).unref();
}

await app.listen({ port: config.port, host: '0.0.0.0' });
void watch();
