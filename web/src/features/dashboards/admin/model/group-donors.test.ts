import { describe, expect, it } from 'vitest';
import { seedDonations } from '../adapters/mock-admin-seed';
import { donationsOfDonor, groupDonors, normalizeDocumentId } from './group-donors';

describe('groupDonors', () => {
  it('agrupa por cédula ignorando puntos y espacios', () => {
    expect(normalizeDocumentId('1.000.000.001')).toBe('1000000001');
    const donors = groupDonors(seedDonations());
    const laura = donors.find((d) => d.name === 'Laura Ficticia');
    expect(laura).toMatchObject({ documentId: '1000000001', donationsCount: 3 });
  });

  it('los totales cuentan solo donaciones recibidas', () => {
    const laura = groupDonors(seedDonations()).find((d) => d.name === 'Laura Ficticia');
    expect(laura?.receivedXlm).toBe('250'); // d-003 (75 XLM) sigue pendiente
    expect(laura?.receivedValueCop).toBe(250000);
  });

  it('devuelve las donaciones individuales de un donante', () => {
    expect(donationsOfDonor(seedDonations(), '1000000001').map((d) => d.id)).toEqual(['d-001', 'd-003', 'd-009']);
  });
});
