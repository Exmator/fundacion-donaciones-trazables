import { sumXlm } from '../../shared/format/stroops';
import { explorerTxUrl, shortenWallet } from '../../shared/format/text';
import type { PublicTransactionDto } from '../../shared/dto/public.dto';

/** Subconjunto de un registro de /accounts/{id}/payments de Horizon. */
export interface HorizonPaymentRecord {
  id: string;
  paging_token: string;
  type: string;
  created_at: string;
  transaction_hash: string;
  transaction_successful?: boolean;
  asset_type?: string;
  from?: string;
  to?: string;
  amount?: string;
}

export type IncomingPayment = HorizonPaymentRecord & { from: string; to: string; amount: string };

/** Pago en XLM, exitoso, recibido por la fundación y enviado por otra cuenta. */
export function isIncomingNativePayment(
  record: HorizonPaymentRecord,
  foundationKey: string,
): record is IncomingPayment {
  return (
    record.type === 'payment' &&
    record.asset_type === 'native' &&
    record.transaction_successful !== false &&
    record.to === foundationKey &&
    typeof record.from === 'string' &&
    record.from !== foundationKey &&
    typeof record.amount === 'string'
  );
}

export function summarizePayments(payments: IncomingPayment[]): { amountXlm: string; count: number } {
  return { amountXlm: sumXlm(payments.map((p) => p.amount)), count: payments.length };
}

/** Convierte un pago en un registro público sin datos personales. */
export function toPublicTransaction(
  payment: IncomingPayment,
  explorerBaseUrl?: string,
): PublicTransactionDto {
  return {
    id: payment.id,
    hash: payment.transaction_hash,
    amountXlm: payment.amount,
    createdAt: payment.created_at,
    walletShort: shortenWallet(payment.from),
    explorerUrl: explorerTxUrl(payment.transaction_hash, explorerBaseUrl),
  };
}
