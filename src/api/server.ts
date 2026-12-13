import Fastify from 'fastify';
import { ValidationError } from '../domain/errors';
import { donationRoutes, type DonationUseCases } from './donation-routes';

/** Arma el servidor HTTP. Las rutas reciben los casos de uso ya construidos. */
export function buildServer(useCases: DonationUseCases, options: { logger?: boolean } = {}) {
  const app = Fastify({ logger: options.logger ?? false, bodyLimit: 16 * 1024 });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ValidationError) return reply.code(400).send({ errors: error.fields });
    const status = (error as { statusCode?: number }).statusCode ?? 500;
    if (status >= 500) request.log.error(error);
    return reply.code(status).send({ message: status >= 500 ? 'Error interno' : 'Solicitud inválida' });
  });

  app.get('/api/health', async () => ({ ok: true }));
  donationRoutes(app, useCases);
  return app;
}
