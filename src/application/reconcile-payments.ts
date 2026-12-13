import { programOfMemo } from '../domain/memo';
import { isPaymentFor } from '../domain/payment';
import type { ChainGateway, DonationRepository } from './ports';

/**
 * Respaldo por si el donante cierra la página antes de confirmar.
 * También recupera donaciones rechazadas cuyo pago sí llegó.
 */
export class ReconcilePayments {
  constructor(
    private readonly donations: DonationRepository,
    private readonly chain: ChainGateway,
    private readonly foundationKey: string,
    private readonly onReceived: (donationId: string) => void = () => {},
  ) {}

  /** Devuelve cuántas donaciones pasaron a recibidas. */
  async execute(): Promise<number> {
    let confirmed = 0;
    for (const payment of await this.chain.listRecentPayments(this.foundationKey)) {
      if (!programOfMemo(payment.memo)) continue;
      const donation = await this.donations.findByMemoCode(payment.memo!);
      if (!donation || donation.status === 'RECIBIDA') continue;
      if (!isPaymentFor(donation, payment, this.foundationKey)) continue;
      if (!(await this.donations.markReceived(donation.id, payment.txHash, payment.createdAt))) continue;
      this.onReceived(donation.id);
      confirmed++;
    }
    return confirmed;
  }
}
