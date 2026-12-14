// Rutas del tablero privado; el contrato está en docs/TABLEROS-INTEGRACION.md.
import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { AllocateDonation } from '../application/allocate-donation';
import type { AdminAuth, AdminReadModel } from '../application/ports';
import {
  donationsOfDonor,
  filterDonations,
  groupDonors,
  normalizeDocumentId,
  summarizeAllocations,
  type DonationQueryDto,
} from '../domain/admin-rules';
import { NotFoundError } from '../domain/errors';
import { SESSION_SECONDS } from '../infrastructure/session-auth';

export interface AdminUseCases {
  auth: AdminAuth;
  data: AdminReadModel;
  allocate: AllocateDonation;
}

const COOKIE = 'donaclaro_admin';
/** HttpOnly: el JavaScript de la página no la lee. SameSite=Strict: otro sitio no la puede usar. */
const cookie = (token: string, maxAge: number) =>
  `${COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${maxAge}`;

function tokenOf(request: FastifyRequest): string {
  const pairs = (request.headers.cookie ?? '').split(';').map((pair) => pair.trim().split('='));
  return pairs.find(([name]) => name === COOKIE)?.[1] ?? '';
}

export function adminRoutes(app: FastifyInstance, { auth, data, allocate }: AdminUseCases): void {
  app.post('/api/admin/login', async (request, reply) => {
    const { email, password } = (request.body ?? {}) as { email?: unknown; password?: unknown };
    const result = auth.login(String(email ?? ''), String(password ?? ''));
    if (result === 'locked') return reply.code(429).send({ message: 'Demasiados intentos. Espera un minuto.' });
    if (result === 'invalid') return reply.code(401).send({ message: 'Credenciales inválidas' });
    reply.header('set-cookie', cookie(result.token, SESSION_SECONDS));
    return { email: result.email };
  });

  // Todo lo registrado dentro de este bloque exige sesión (HU-16).
  app.register(async (secured) => {
    secured.addHook('onRequest', async (request, reply) => {
      if (!auth.emailOf(tokenOf(request))) return reply.code(401).send({ message: 'Sesión no válida' });
    });

    secured.get('/api/admin/session', async (request) => ({ email: auth.emailOf(tokenOf(request)) }));

    secured.post('/api/admin/logout', async (request, reply) => {
      auth.logout(tokenOf(request));
      return reply.header('set-cookie', cookie('', 0)).code(204).send();
    });

    secured.get('/api/admin/donations', async (request) => {
      const query = request.query as Record<string, string | undefined>;
      return filterDonations(await data.listDonations(), {
        ...query,
        unassigned: query.unassigned === 'true',
      } as DonationQueryDto);
    });

    secured.post<{ Params: { id: string } }>('/api/admin/donations/:id/allocations', async (request) => {
      const { projectId, amountXlm } = (request.body ?? {}) as Record<string, unknown>;
      return allocate.execute(
        request.params.id,
        { projectId: String(projectId ?? ''), amountXlm: String(amountXlm ?? '') },
        auth.emailOf(tokenOf(request))!,
      );
    });

    secured.get('/api/admin/donors', async () => groupDonors(await data.listDonations()));

    secured.get<{ Params: { documentId: string } }>('/api/admin/donors/:documentId', async (request) => {
      const donations = await data.listDonations();
      const target = normalizeDocumentId(request.params.documentId);
      const summary = groupDonors(donations).find((donor) => donor.documentId === target);
      if (!summary) throw new NotFoundError('Donante no encontrado');
      return { ...summary, donations: donationsOfDonor(donations, target) };
    });

    secured.get('/api/admin/projects', async () => data.listProjects());

    secured.get('/api/admin/projects/summary', async () =>
      summarizeAllocations(await data.listDonations(), await data.listProjects()),
    );
  });
}
