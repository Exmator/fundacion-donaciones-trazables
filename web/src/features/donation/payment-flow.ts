import type { PublicDonation } from './api';
import { PAYMENT_TIMEOUT_S, SignatureDeclined, wasRefused, type SignedPayment } from './freighter';

export interface PaymentFlowDeps {
  sign(): Promise<SignedPayment>;
  confirm(txHash: string): Promise<PublicDonation>;
  reject(): Promise<PublicDonation>;
  now(): number;
}

/**
 * Paga una donación sin arriesgar un doble cobro: si ya se envió una transacción,
 * un reintento primero la verifica y solo vuelve a firmar cuando ya no puede entrar.
 */
export function createPaymentFlow(deps: PaymentFlowDeps) {
  let sent: { hash: string; expiresAt: number } | null = null;

  return {
    hasSentPayment: () => sent !== null,

    async pay(): Promise<PublicDonation> {
      if (sent) {
        try {
          return await deps.confirm(sent.hash);
        } catch (error) {
          if (deps.now() < sent.expiresAt) throw error;
          sent = null; // venció sin entrar a la red
        }
      }

      let payment: SignedPayment;
      try {
        payment = await deps.sign();
      } catch (error) {
        if (error instanceof SignatureDeclined) return deps.reject();
        throw error;
      }

      sent = { hash: payment.hash, expiresAt: deps.now() + PAYMENT_TIMEOUT_S * 1000 };
      try {
        await payment.submit();
      } catch (error) {
        if (wasRefused(error)) {
          sent = null;
          throw new Error('La red rechazó el pago. Revisa tu saldo e inténtalo de nuevo.');
        }
        // Respuesta perdida: el pago pudo entrar, así que se verifica abajo.
      }
      return deps.confirm(payment.hash);
    },
  };
}
