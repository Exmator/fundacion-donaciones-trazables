import { describe, expect, it } from 'vitest';
import { seedDonations } from '../adapters/mock-admin-seed';
import { allocatedXlm, canAllocate, unassignedXlm, valueCopOfAllocation, valueCopOfXlm } from './allocations';

const donations = seedDonations();
const byId = (id: string) => donations.find((d) => d.id === id)!;

describe('saldo sin asignar', () => {
  it('suma lo repartido y descuenta lo que falta', () => {
    expect(allocatedXlm(byId('d-002'))).toBe('500');
    expect(unassignedXlm(byId('d-002'))).toBe('700.5');
    expect(unassignedXlm(byId('d-001'))).toBe('0'); // repartida por completo
  });

  it('una donación sin repartos queda completa como sin asignar', () => {
    expect(unassignedXlm(byId('d-008'))).toBe('30');
    expect(canAllocate(byId('d-008'))).toBe(true);
  });

  it('solo las recibidas y en dinero tienen saldo', () => {
    expect(unassignedXlm(byId('d-003'))).toBe('0'); // pendiente
    expect(unassignedXlm(byId('d-004'))).toBe('0'); // especie
    expect(canAllocate(byId('d-001'))).toBe(false);
  });
});

describe('valor en pesos del reparto', () => {
  it('es proporcional a la parte repartida', () => {
    const [first] = byId('d-001').allocations;
    expect(valueCopOfAllocation(byId('d-001'), first)).toBe(150000);
    expect(valueCopOfXlm(byId('d-002'), '700.5')).toBe(700500);
  });

  it('es cero si la donación no tiene valor en pesos', () => {
    expect(valueCopOfXlm(byId('d-007'), '1')).toBe(0);
  });
});
