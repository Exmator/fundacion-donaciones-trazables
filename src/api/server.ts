import Fastify from 'fastify';
import type { GetPublicProjects } from '../application/get-public-projects';
import { ConflictError, NotFoundError, PaymentNotVerifiedError, RuleError, ValidationError } from '../domain/errors';
import { adminRoutes, type AdminUseCases } from './admin-routes';
import { donationRoutes, type DonationUseCases } from './donation-routes';
import { publicRoutes } from './public-routes';

/** Arma el servidor HTTP. Las rutas reciben los casos de uso ya construidos. */
export type ServerUseCases = DonationUseCases & { publicProjects: GetPublicProjects; admin: AdminUseCases };

export function buildServer(useCases: ServerUseCases, options: { logger?: boolean } = {}) {
  const app = Fastify({ logger: options.logger ?? false, bodyLimit: 16 * 1024 });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ValidationError) return reply.code(400).send({ errors: error.fields });
    for (const [type, code] of [[NotFoundError, 404], [ConflictError, 409], [PaymentNotVerifiedError, 422], [RuleError, 422]] as const) {
      if (error instanceof type) return reply.code(code).send({ message: error.message });
    }
    const status = (error as { statusCode?: number }).statusCode ?? 500;
    if (status >= 500) request.log.error(error);
    return reply.code(status).send({ message: status >= 500 ? 'Error interno' : 'Solicitud inválida' });
  });

  app.get('/api/health', async () => ({ ok: true }));
  donationRoutes(app, useCases);
  publicRoutes(app, useCases);
  adminRoutes(app, useCases.admin);
  return app;
}
