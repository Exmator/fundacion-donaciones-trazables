// Contenido del certificado de donación (HU-07). Es puro: el PDF solo lo dibuja.
import { formatCop, formatDateTime, formatXlm } from '../../web/src/features/dashboards/shared/format/text';
import type { Donation, PersonType } from './donation';
import type { Program } from './program';

export type CertificateStatus = 'NO_GENERADO' | 'GENERADO' | 'ENVIADO' | 'FALLIDO';

export interface Certificate {
  number: string;
  status: CertificateStatus;
}

export interface Valuation {
  copRate: number; // COP por 1 XLM
  valueCop: number;
  isFallback: boolean; // true si no se pudo consultar la tasa del momento
}

export interface FoundationSettings {
  name: string;
  nit: string;
  entityType: string;
  rte: string; // constancia del Régimen Tributario Especial
  legalRepresentative: string;
  accountant: string;
}

export interface CertificateContent {
  title: string;
  number: string;
  sections: { heading: string; rows: [label: string, value: string][] }[];
  signatures: { name: string; role: string }[];
  legend: string;
}

export const TESTNET_LEGEND = 'Sin validez tributaria (testnet)';

const PERSON: Record<PersonType, string> = { NATURAL: 'Persona natural', JURIDICA: 'Persona jurídica' };

export function certificateNumber(sequence: number, issuedAt: Date): string {
  return `DC-${issuedAt.getUTCFullYear()}-${String(sequence).padStart(6, '0')}`;
}

export function buildCertificate(input: {
  number: string;
  donation: Donation & { txHash: string; receivedAt: string };
  program: Program;
  valuation: Valuation;
  foundation: FoundationSettings;
  explorerUrl: string;
  issuedAt: Date;
}): CertificateContent {
  const { number, donation, program, valuation, foundation, explorerUrl, issuedAt } = input;
  const { donor } = donation;
  // Con decimales, para que cantidad por tasa reproduzca el valor en pesos.
  const exactRate = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(valuation.copRate);
  const rate = `$ ${exactRate} COP por XLM${valuation.isFallback ? ' (tasa de respaldo)' : ''}`;
  return {
    title: 'Certificado de donación',
    number,
    sections: [
      {
        heading: 'Entidad que recibe',
        rows: [
          ['Nombre', foundation.name],
          ['NIT', foundation.nit],
          ['Tipo de entidad', foundation.entityType],
          ['Régimen Tributario Especial', foundation.rte],
        ],
      },
      {
        heading: 'Donante',
        rows: [
          ['Nombre o razón social', donor.name],
          ['Cédula o NIT', donor.documentId],
          ['Tipo de persona', PERSON[donor.personType]],
        ],
      },
      {
        heading: 'Donación',
        rows: [
          ['Fecha de la donación', formatDateTime(donation.receivedAt)],
          ['Clase de bien donado', 'Dinero (criptoactivo XLM en testnet)'],
          ['Cantidad', formatXlm(donation.amountXlm)],
          ['Valor en pesos', formatCop(valuation.valueCop)],
          ['Tasa usada', rate],
          ['Manera en que se efectuó', 'Transferencia en la red Stellar (testnet)'],
          ['Hash de la transacción', donation.txHash],
          ['Verificación', explorerUrl],
          ['Destinación', `Programa ${program.name}`],
          ['Expedido', formatDateTime(issuedAt.toISOString())],
        ],
      },
    ],
    signatures: [
      { name: foundation.legalRepresentative, role: 'Representante legal' },
      { name: foundation.accountant, role: 'Contador público o revisor fiscal' },
    ],
    legend: TESTNET_LEGEND,
  };
}
