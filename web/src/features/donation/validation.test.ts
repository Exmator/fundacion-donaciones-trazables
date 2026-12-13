import { describe, expect, it } from 'vitest';
import { EMPTY_FORM, normalizeForm, validateForm, type DonationForm } from './validation';

const FORM: DonationForm = {
  name: 'Persona de Prueba',
  documentId: '1.000.000.001',
  personType: 'NATURAL',
  email: 'prueba@example.com',
  amountXlm: '10,5',
};

describe('formulario de donación', () => {
  it('acepta un formulario completo con coma decimal', () => {
    expect(validateForm(normalizeForm(FORM))).toEqual({});
  });

  it('marca todos los campos obligatorios vacíos', () => {
    expect(Object.keys(validateForm(EMPTY_FORM))).toHaveLength(5);
  });

  it('no acepta un monto en cero', () => {
    expect(validateForm({ ...FORM, amountXlm: '0.0' }).amountXlm).toBeDefined();
  });
});
