import type { FastifyInstance } from 'fastify';
import type { GetPublicProjects } from '../application/get-public-projects';

/** Rutas sin sesión del tablero público: nunca devuelven datos del donante. */
export function publicRoutes(app: FastifyInstance, useCases: { publicProjects: GetPublicProjects }): void {
  app.get('/api/public/projects', async () => useCases.publicProjects.execute());
}
