// Punto de composición: aquí se crean los adaptadores y se inyectan a los casos de uso.
import { buildServer } from './api/server';
import { RegisterDonation } from './application/register-donation';
import { readConfig } from './infrastructure/config';
import { openDatabase } from './infrastructure/db/database';
import { SqliteDonationRepository } from './infrastructure/db/sqlite-donation-repository';

const config = readConfig(process.env);
const clock = { now: () => new Date() };
const donations = new SqliteDonationRepository(openDatabase(config.dbPath));
const app = buildServer({ register: new RegisterDonation(donations, clock) }, { logger: true });

await app.listen({ port: config.port, host: '0.0.0.0' });
