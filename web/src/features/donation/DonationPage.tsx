import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ApiError, registerDonation, type PublicDonation } from './api';
import { Field } from './Field';
import { EMPTY_FORM, normalizeForm, validateForm, type DonationForm, type FormErrors } from './validation';

export function DonationPage() {
  const [form, setForm] = useState<DonationForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [donation, setDonation] = useState<PublicDonation>();

  const bind = (name: keyof DonationForm) => ({
    name,
    value: form[name],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((current) => ({ ...current, [name]: event.target.value })),
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const clean = normalizeForm(form);
    const found = validateForm(clean);
    setErrors(found);
    setMessage('');
    if (Object.keys(found).length > 0) return;
    setSending(true);
    try {
      setDonation(await registerDonation(clean));
    } catch (error) {
      if (error instanceof ApiError) setErrors(error.fields);
      setMessage(error instanceof Error ? error.message : 'No se pudo registrar la donación.');
    } finally {
      setSending(false);
    }
  }

  if (donation) {
    return (
      <main className="donation">
        <h1>Donación registrada</h1>
        <p>
          Tu donación de <strong>{donation.amountXlm} XLM</strong> quedó pendiente de pago.
        </p>
        <p>
          Código de tu donación: <code>{donation.memoCode}</code>
        </p>
      </main>
    );
  }

  return (
    <main className="donation">
      <h1>Dona a la fundación Semillas de Amor</h1>
      <p>Programa: Donación monetaria. Demostración en testnet: usa datos ficticios, no dinero real.</p>
      <form onSubmit={submit} noValidate>
        <Field label="Nombre o razón social" error={errors.name}>
          <input {...bind('name')} autoComplete="name" />
        </Field>
        <Field label="Tipo de persona" error={errors.personType}>
          <select {...bind('personType')}>
            <option value="">Elige…</option>
            <option value="NATURAL">Natural</option>
            <option value="JURIDICA">Jurídica</option>
          </select>
        </Field>
        <Field label="Cédula o NIT" error={errors.documentId}>
          <input {...bind('documentId')} inputMode="numeric" />
        </Field>
        <Field label="Correo (allí llega el certificado)" error={errors.email}>
          <input {...bind('email')} type="email" autoComplete="email" />
        </Field>
        <Field label="Tipo de donación">
          <input value="Dinero (XLM)" disabled />
        </Field>
        <Field label="Cuánto vas a donar (XLM)" error={errors.amountXlm}>
          <input {...bind('amountXlm')} inputMode="decimal" />
        </Field>
        {message && <p role="alert">{message}</p>}
        <button type="submit" disabled={sending}>
          {sending ? 'Registrando…' : 'Donar'}
        </button>
      </form>
    </main>
  );
}
