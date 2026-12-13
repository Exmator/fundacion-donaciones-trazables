import type { DonationForm, FormErrors } from './validation';

export interface PublicDonation {
  id: string;
  programCode: string;
  memoCode: string;
  amountXlm: string;
  status: 'PENDIENTE' | 'RECIBIDA' | 'RECHAZADA';
  txHash: string | null;
}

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

export const registerDonation = (form: DonationForm) => post<PublicDonation>('/donations', form);
