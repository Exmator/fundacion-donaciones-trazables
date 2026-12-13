// Punto de composición: aquí se crean los adaptadores y se inyectan a los casos de uso.
import { buildServer } from './api/server';
import { ConfirmMoneyDonation } from './application/confirm-money-donation';
import { ReconcilePayments } from './application/reconcile-payments';
import { RegisterDonation } from './application/register-donation';
import { RejectDonation } from './application/reject-donation';
import { readConfig } from './infrastructure/config';
import { openDatabase } from './infrastructure/db/database';
import { SqliteDonationRepository } from './infrastructure/db/sqlite-donation-repository';
import { HorizonGateway } from './infrastructure/horizon-gateway';

const RECONCILE_EVERY_MS = 15_000;

const config = readConfig(process.env);
if (!/^G[A-Z2-7]{55}$/.test(config.foundationPublicKey)) {
  throw new Error('Falta VITE_FOUNDATION_PUBLIC_KEY en .env (créala con: npm run testnet:account)');
}

const clock = { now: () => new Date() };
const donations = new SqliteDonationRepository(openDatabase(config.dbPath));
const chain = new HorizonGateway(config.horizonUrl);
const reconcile = new ReconcilePayments(donations, chain, config.foundationPublicKey);

const app = buildServer(
  {
    register: new RegisterDonation(donations, clock),
    confirm: new ConfirmMoneyDonation(donations, chain, config.foundationPublicKey),
    reject: new RejectDonation(donations),
    donations,
    payment: {
      destination: config.foundationPublicKey,
      horizonUrl: config.horizonUrl,
      networkPassphrase: config.networkPassphrase,
    },
  },
  { logger: true },
);

// Se programa la siguiente revisión al terminar la anterior, para que no se solapen.
async function watchPayments(): Promise<void> {
  try {
    const confirmed = await reconcile.execute();
    if (confirmed > 0) app.log.info(`Pagos confirmados desde la cadena: ${confirmed}`);
  } catch (error) {
    app.log.warn(error, 'No se pudo revisar Horizon');
  }
  setTimeout(watchPayments, RECONCILE_EVERY_MS).unref();
}

await app.listen({ port: config.port, host: '0.0.0.0' });
void watchPayments();
