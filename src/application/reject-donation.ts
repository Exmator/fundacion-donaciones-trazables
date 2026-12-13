import type { Donation } from '../domain/donation';
import { ConflictError, NotFoundError } from '../domain/errors';
import type { DonationRepository } from './ports';

/** HU-01: el donante desiste. Una donación rechazada no suma ni genera certificado. */
export class RejectDonation {
  constructor(private readonly donations: DonationRepository) {}

  async execute(donationId: string): Promise<Donation> {
    await this.donations.markRejected(donationId);
    const donation = await this.donations.findById(donationId);
    if (!donation) throw new NotFoundError('Donación no encontrada');
    if (donation.status === 'RECIBIDA') throw new ConflictError('La donación ya fue recibida');
    return donation;
  }
}
