import type { FastifyInstance } from 'fastify';
import type { RegisterDonation } from '../application/register-donation';
import type { Donation, DonationInput } from '../domain/donation';

export interface DonationUseCases {
  register: RegisterDonation;
}

/** Vista pública de una donación: nunca incluye datos del donante. */
export function toPublicDonation({ id, programCode, memoCode, amountXlm, status, txHash }: Donation) {
  return { id, programCode, memoCode, amountXlm, status, txHash };
}

export function donationRoutes(app: FastifyInstance, useCases: DonationUseCases): void {
  app.post('/api/donations', async (request, reply) => {
    const donation = await useCases.register.execute((request.body ?? {}) as DonationInput);
    return reply.code(201).send(toPublicDonation(donation));
  });
}
