import { formatXlm } from '../../web/src/features/dashboards/shared/format/text';
import { TESTNET_LEGEND } from './certificate';
import type { Donation } from './donation';

/** Correo que recibe el donante con su certificado. */
export function certificateMessage(donation: Donation, number: string, pdf: Uint8Array) {
  return {
    to: donation.donor.email,
    subject: `Tu certificado de donación ${number}`,
    text: [
      `Hola ${donation.donor.name}:`,
      '',
      `Gracias por donar ${formatXlm(donation.amountXlm)} a la fundación Semillas de Amor.`,
      `Adjuntamos tu certificado ${number}. Código de tu donación: ${donation.memoCode}.`,
      '',
      TESTNET_LEGEND,
    ].join('\n'),
    attachments: [{ filename: `certificado-${number}.pdf`, content: pdf }],
  };
}
