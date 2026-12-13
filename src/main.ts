// Punto de composición: aquí se crean los adaptadores y se inyectan a los casos de uso.
import { buildServer } from './api/server';
import { readConfig } from './infrastructure/config';

const config = readConfig(process.env);
const app = buildServer({ logger: true });

await app.listen({ port: config.port, host: '0.0.0.0' });
