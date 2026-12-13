export interface DonationForm {
  name: string;
  documentId: string;
  personType: '' | 'NATURAL' | 'JURIDICA';
  email: string;
  amountXlm: string;
}

export type FormErrors = Partial<Record<keyof DonationForm, string>>;

export const EMPTY_FORM: DonationForm = { name: '', documentId: '', personType: '', email: '', amountXlm: '' };

/** En Colombia es común escribir los decimales con coma. */
export function normalizeForm(form: DonationForm): DonationForm {
  return { ...form, amountXlm: form.amountXlm.trim().replace(',', '.') };
}

/** Validación previa al envío (HU-02); el servidor vuelve a validar todo. */
export function validateForm(form: DonationForm): FormErrors {
  const errors: FormErrors = {};
  if (form.name.trim().length < 3) errors.name = 'Escribe el nombre o razón social.';
  if (!/^\d{5,12}(-\d)?$/.test(form.documentId.replace(/[.\s]/g, ''))) {
    errors.documentId = 'Cédula o NIT inválido.';
  }
  if (!form.personType) errors.personType = 'Elige persona natural o jurídica.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Correo inválido.';
  const amount = form.amountXlm.trim();
  if (!/^\d+(\.\d{1,7})?$/.test(amount) || !/[1-9]/.test(amount)) {
    errors.amountXlm = 'Monto mayor que 0, con máximo 7 decimales.';
  }
  return errors;
}
