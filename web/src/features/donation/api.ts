import type { DonationForm, FormErrors } from './validation';

export interface PublicDonation {
  id: string;
  programCode: string;
  memoCode: string;
  amountXlm: string;
  status: 'PENDIENTE' | 'RECIBIDA' | 'RECHAZADA';
  txHash: string | null;
}

export interface PaymentSettings {
  destination: string;
  horizonUrl: string;
  networkPassphrase: string;
}

export type CreatedDonation = PublicDonation & { payment: PaymentSettings };

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly fields: FormErrors = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(data.message ?? 'Revisa los datos e inténtalo de nuevo.', data.errors);
  return data as T;
}

export const registerDonation = (form: DonationForm) => post<CreatedDonation>('/donations', form);
export const confirmDonation = (id: string, txHash: string) =>
  post<PublicDonation>(`/donations/${id}/confirm`, { txHash });
export const rejectDonation = (id: string) => post<PublicDonation>(`/donations/${id}/reject`, {});

export interface CertificateInfo {
  number: string;
  status: 'NO_GENERADO' | 'GENERADO' | 'ENVIADO' | 'FALLIDO';
}

export async function getCertificate(donationId: string): Promise<CertificateInfo | null> {
  const response = await fetch(`/api/donations/${donationId}`);
  if (!response.ok) return null;
  return ((await response.json()) as { certificate: CertificateInfo | null }).certificate;
}

export const sendCertificate = (donationId: string) =>
  post<CertificateInfo>(`/donations/${donationId}/certificate/send`, {});
