import type { Donation } from './donation';
import { xlmToStroops } from './xlm';

/** Un pago en XLM leído de la cadena, con el memo de su transacción. */
export interface ChainPayment {
  txHash: string;
  memo: string | null;
  from: string;
  to: string;
  amountXlm: string;
  createdAt: string; // ISO 8601, fecha del ledger
}

/** La cadena es la prueba: destino, monto y memo deben coincidir con la donación. */
export function isPaymentFor(donation: Donation, payment: ChainPayment, foundationKey: string): boolean {
  return (
    payment.memo === donation.memoCode &&
    payment.to === foundationKey &&
    payment.from !== foundationKey &&
    xlmToStroops(payment.amountXlm) === xlmToStroops(donation.amountXlm)
  );
}
