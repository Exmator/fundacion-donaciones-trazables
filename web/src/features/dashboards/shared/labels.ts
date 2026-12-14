import type {
  CertificateStatusDto,
  DonationStatusDto,
  DonationTypeDto,
  PersonTypeDto,
} from './dto/donation.dto';

export const DONATION_TYPE_LABEL: Record<DonationTypeDto, string> = {
  DINERO: 'Dinero',
  ESPECIE: 'Especie (alimentos)',
  OBJETOS: 'Objetos',
  SERVICIO: 'Servicio (voluntariado)',
};

export const DONATION_STATUS_LABEL: Record<DonationStatusDto, string> = {
  PENDIENTE: 'Pendiente',
  RECIBIDA: 'Recibida',
  RECHAZADA: 'Rechazada',
};

export const CERTIFICATE_STATUS_LABEL: Record<CertificateStatusDto, string> = {
  NO_GENERADO: 'No generado',
  GENERADO: 'Generado',
  ENVIADO: 'Enviado',
  FALLIDO: 'Fallido',
  ANULADO: 'Anulado',
};

export const PERSON_TYPE_LABEL: Record<PersonTypeDto, string> = {
  NATURAL: 'Natural',
  JURIDICA: 'Jurídica',
};
