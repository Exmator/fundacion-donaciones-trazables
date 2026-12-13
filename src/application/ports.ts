import type { Donation } from '../domain/donation';
import type { ChainPayment } from '../domain/payment';

export interface DonationRepository {
  insert(donation: Donation): Promise<void>;
  findById(id: string): Promise<Donation | null>;
  findByMemoCode(memoCode: string): Promise<Donation | null>;
  /** Devuelve false si ya estaba recibida o el pago ya se usó: nunca se confirma dos veces. */
  markReceived(id: string, txHash: string, receivedAt: string): Promise<boolean>;
  /** Solo desde pendiente. */
  markRejected(id: string): Promise<void>;
}

export interface Clock {
  now(): Date;
}

export interface ChainGateway {
  /** Pagos en XLM de una transacción exitosa; vacío si no existe. */
  getPayments(txHash: string): Promise<ChainPayment[]>;
  /** Pagos más recientes que ha recibido la cuenta. */
  listRecentPayments(account: string): Promise<ChainPayment[]>;
}
