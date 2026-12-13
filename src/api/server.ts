import Fastify from 'fastify';

/** Arma el servidor HTTP. Las rutas reciben los casos de uso ya construidos. */
export function buildServer(options: { logger?: boolean } = {}) {
  const app = Fastify({ logger: options.logger ?? false });
  app.get('/api/health', async () => ({ ok: true }));
  return app;
}
