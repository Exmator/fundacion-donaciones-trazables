import { ValidationError } from './errors';
import { xlmToStroops } from './xlm';

export type DonationStatus = 'PENDIENTE' | 'RECIBIDA' | 'RECHAZADA';
export type PersonType = 'NATURAL' | 'JURIDICA';
export { DONATION_TYPES } from '../../web/src/features/dashboards/shared/dto/donation.dto';

/** Datos personales: solo viven en la base de datos privada. */
export interface Donor {
  name: string; // nombre o razón social
  documentId: string; // cédula o NIT
  personType: PersonType;
  email: string;
}

export interface Donation {
  id: string;
  programCode: string;
  memoCode: string; // único; viaja en el memo del pago
  type: 'DINERO'; // especie, objetos y servicio son HU futuras
  description: string;
  amountXlm: string;
  donor: Donor;
  status: DonationStatus;
  txHash: string | null;
  createdAt: string;
  receivedAt: string | null;
}

export interface DonationInput {
  name?: unknown;
  documentId?: unknown;
  personType?: unknown;
  email?: unknown;
  amountXlm?: unknown;
}

const MAX_STROOPS = 9223372036854775807n; // máximo de Stellar
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

function isValidAmount(value: string): boolean {
  try {
    const stroops = xlmToStroops(value);
    return stroops > 0n && stroops <= MAX_STROOPS;
  } catch {
    return false;
  }
}

/** Valida y normaliza lo que envía el formulario (HU-02). */
export function parseDonationInput(input: DonationInput): { donor: Donor; amountXlm: string } {
  const name = text(input.name);
  const documentId = text(input.documentId).replace(/[.\s]/g, '');
  const personType = text(input.personType);
  const email = text(input.email).toLowerCase();
  const amountXlm = text(input.amountXlm);
  const fields: Record<string, string> = {};

  if (name.length < 3 || name.length > 120) fields.name = 'Escribe el nombre o razón social.';
  if (!/^\d{5,12}(-\d)?$/.test(documentId)) fields.documentId = 'Cédula o NIT inválido.';
  if (personType !== 'NATURAL' && personType !== 'JURIDICA') {
    fields.personType = 'Elige persona natural o jurídica.';
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = 'Correo inválido.';
  if (!isValidAmount(amountXlm)) fields.amountXlm = 'Monto mayor que 0, con máximo 7 decimales.';
  if (Object.keys(fields).length > 0) throw new ValidationError(fields);

  return { donor: { name, documentId, personType: personType as PersonType, email }, amountXlm };
}
