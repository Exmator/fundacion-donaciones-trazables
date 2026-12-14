// Punto de composición: aquí se crean los adaptadores y se inyectan a los casos de uso.
import { buildServer } from './api/server';
import { AllocateDonation } from './application/allocate-donation';
import { ConfirmMoneyDonation } from './application/confirm-money-donation';
import { GetPublicProjects } from './application/get-public-projects';
import { IssueCertificate } from './application/issue-certificate';
import { ManageProjects } from './application/manage-projects';
import { ReconcilePayments } from './application/reconcile-payments';
import { RegisterDonation } from './application/register-donation';
import { RejectDonation } from './application/reject-donation';
import { SendCertificate } from './application/send-certificate';
import { CoinbaseRateProvider } from './infrastructure/coinbase-rate';
import { readConfig } from './infrastructure/config';
import { openDatabase } from './infrastructure/db/database';
import { SqliteAdminReadModel } from './infrastructure/db/sqlite-admin-read-model';
import { SqliteAllocationRepository } from './infrastructure/db/sqlite-allocation-repository';
import { SqliteCertificateRepository } from './infrastructure/db/sqlite-certificate-repository';
import { SqliteDonationRepository } from './infrastructure/db/sqlite-donation-repository';
import { SqliteProjectRepository } from './infrastructure/db/sqlite-project-repository';
import { readFoundationSettings } from './infrastructure/foundation-settings';
import { HorizonGateway } from './infrastructure/horizon-gateway';
import { PdfCertificateRenderer } from './infrastructure/pdf-certificate-renderer';
import { SessionAuth } from './infrastructure/session-auth';
import { SmtpMailer } from './infrastructure/smtp-mailer';

const WATCH_EVERY_MS = 15_000;
const MAX_SEND_ATTEMPTS = 5; // después queda FALLIDO hasta un reintento manual

const config = readConfig(process.env);
if (!/^G[A-Z2-7]{55}$/.test(config.foundationPublicKey)) {
  throw new Error('Falta VITE_FOUNDATION_PUBLIC_KEY en .env (créala con: npm run testnet:account)');
}

const clock = { now: () => new Date() };
const db = openDatabase(config.dbPath);
const donations = new SqliteDonationRepository(db);
const certificates = new SqliteCertificateRepository(db);
const chain = new HorizonGateway(config.horizonUrl);
const adminData = new SqliteAdminReadModel(db);
const issueCertificate = new IssueCertificate(
  donations,
  certificates,
  new CoinbaseRateProvider(config.fallbackCopRate),
  new PdfCertificateRenderer(),
  readFoundationSettings(process.env),
  clock,
);

const sendCertificate = new SendCertificate(donations, certificates, new SmtpMailer(config.smtp), clock);

async function deliver(donationId: string): Promise<void> {
  await issueCertificate.execute(donationId);
  const { number, status } = await sendCertificate.execute(donationId);
  if (status === 'FALLIDO') app.log.warn(`No se pudo enviar el certificado ${number}`);
}

// Evento "donación recibida": no bloquea la respuesta; si falla, el vigilante reintenta.
function onReceived(donationId: string): void {
  deliver(donationId).catch((error) => app.log.error(error, 'No se pudo entregar el certificado'));
}

const reconcile = new ReconcilePayments(donations, chain, config.foundationPublicKey, onReceived);

const app = buildServer(
  {
    register: new RegisterDonation(donations, clock),
    confirm: new ConfirmMoneyDonation(donations, chain, config.foundationPublicKey, onReceived),
    reject: new RejectDonation(donations),
    sendCertificate,
    donations,
    publicProjects: new GetPublicProjects(adminData),
    admin: {
      auth: new SessionAuth(config.admin),
      data: adminData,
      allocate: new AllocateDonation(adminData, new SqliteAllocationRepository(db), clock),
      projects: new ManageProjects(adminData, new SqliteProjectRepository(db)),
      sendCertificate,
    },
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
    for (const id of await certificates.listUnsentDonationIds(MAX_SEND_ATTEMPTS)) await sendCertificate.execute(id);
  } catch (error) {
    app.log.warn(error, 'No se pudieron entregar certificados pendientes');
  }
  setTimeout(watch, WATCH_EVERY_MS).unref();
}

if (!config.admin.email || !config.admin.password) {
  app.log.warn('Sin ADMIN_EMAIL y ADMIN_PASSWORD nadie puede entrar al tablero privado');
}

await app.listen({ port: config.port, host: '0.0.0.0' });
void watch();
