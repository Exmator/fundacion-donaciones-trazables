export const DONATION_TYPES = ['DINERO', 'ESPECIE', 'OBJETOS', 'SERVICIO'] as const;
export type DonationTypeDto = (typeof DONATION_TYPES)[number];

export const DONATION_STATUSES = ['PENDIENTE', 'RECIBIDA'] as const;
export type DonationStatusDto = (typeof DONATION_STATUSES)[number];

export const CERTIFICATE_STATUSES = ['NO_GENERADO', 'GENERADO', 'ENVIADO', 'FALLIDO'] as const;
export type CertificateStatusDto = (typeof CERTIFICATE_STATUSES)[number];

export const PERSON_TYPES = ['NATURAL', 'JURIDICA'] as const;
export type PersonTypeDto = (typeof PERSON_TYPES)[number];

/** Identidad del donante. Solo viaja por endpoints del tablero privado. */
export interface DonorIdentityDto {
  documentId: string; // cédula o NIT
  name: string; // nombre o razón social
  personType: PersonTypeDto;
}

/** Una donación de cualquier tipo, con los datos completos que ve el administrador (HU-17). */
export interface AdminDonationDto {
  id: string;
  type: DonationTypeDto;
  description: string; // qué se donó
  quantity: number | null;
  amountXlm: string | null; // decimal con hasta 7 decimales; solo donaciones en dinero
  valueCop: number | null; // valor en COP (referencial si aún no hay tasa confirmada)
  donor: DonorIdentityDto;
  txHash: string | null; // solo donaciones en dinero
  projectId: string;
  projectName: string;
  status: DonationStatusDto;
  certificateStatus: CertificateStatusDto;
  createdAt: string; // ISO 8601
  receivedAt: string | null;
}

export interface DonationQueryDto {
  status?: DonationStatusDto;
  certificateStatus?: CertificateStatusDto;
  projectId?: string;
  type?: DonationTypeDto;
}

/** Registro de cada reasignación de proyecto (HU-24). */
export interface AssignmentChangeDto {
  donationId: string;
  fromProjectId: string | null;
  toProjectId: string;
  changedAt: string;
  changedBy: string;
}
