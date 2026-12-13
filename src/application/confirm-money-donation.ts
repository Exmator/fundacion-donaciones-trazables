import type { Donation } from '../domain/donation';
import { NotFoundError, PaymentNotVerifiedError } from '../domain/errors';
import { isPaymentFor } from '../domain/payment';
import type { ChainGateway, DonationRepository } from './ports';

/** HU-01: no confía en el cliente; verifica el pago en la cadena antes de marcar RECIBIDA. */
export class ConfirmMoneyDonation {
  constructor(
    private readonly donations: DonationRepository,
    private readonly chain: ChainGateway,
    private readonly foundationKey: string,
    private readonly onReceived: (donationId: string) => void = () => {},
  ) {}

  async execute(donationId: string, txHash: string): Promise<Donation> {
    const donation = await this.donations.findById(donationId);
    if (!donation) throw new NotFoundError('Donación no encontrada');
    if (donation.status === 'RECIBIDA' && donation.txHash === txHash) return donation;

    const payments = /^[0-9a-f]{64}$/.test(txHash) ? await this.chain.getPayments(txHash) : [];
    const payment = payments.find((p) => isPaymentFor(donation, p, this.foundationKey));
    if (!payment) throw new PaymentNotVerifiedError('No encontramos un pago que coincida con esta donación');

    const changed = await this.donations.markReceived(donationId, payment.txHash, payment.createdAt);
    if (changed) this.onReceived(donationId);
    return (await this.donations.findById(donationId))!;
  }
}
