import { describe, expect, it } from 'vitest';
import { seedDonations, seedProjects } from '../adapters/mock-admin-seed';
import {
  assignableProjects, canAssignToProject, canMarkReceived, canReject, canResendCertificate,
  canUnconfirm, filterDonations, validateAllocation, validateProjectInput,
} from './donation-rules';

const donations = seedDonations();
const projects = seedProjects();
const byId = (id: string) => donations.find((d) => d.id === id)!;

describe('reglas de donaciones', () => {
  it('los alimentos no se pueden asignar a un proyecto solo en dinero', () => {
    const dinero = projects.find((p) => p.id === 'salarios')!;
    expect(canAssignToProject('ESPECIE', dinero)).toBe(false);
    expect(canAssignToProject('DINERO', dinero)).toBe(true);
  });

  it('un proyecto desactivado no recibe asignaciones', () => {
    const salarios = projects.find((p) => p.id === 'salarios')!;
    expect(canAssignToProject('DINERO', { ...salarios, active: false })).toBe(false);
    expect(assignableProjects(byId('d-001'), projects)).toHaveLength(6);
    expect(assignableProjects(byId('d-004'), projects)).toEqual([]); // ningún proyecto del MVP recibe especie
  });

  it('solo especie, objetos y servicio pendientes se marcan como recibidos a mano', () => {
    expect(canMarkReceived(byId('d-004'))).toBe(true);
    expect(canMarkReceived(byId('d-003'))).toBe(false); // dinero: lo confirma Stellar
    expect(canMarkReceived(byId('d-005'))).toBe(false); // ya recibida
  });

  it('se reenvía el certificado solo si ya existe o falló', () => {
    expect(canResendCertificate(byId('d-005'))).toBe(true);
    expect(canResendCertificate(byId('d-004'))).toBe(false);
  });

  it('filtra por estado, certificado y proyecto repartido', () => {
    expect(filterDonations(donations, { status: 'PENDIENTE' }).map((d) => d.id)).toEqual(['d-003', 'd-004', 'd-007']);
    expect(filterDonations(donations, { certificateStatus: 'FALLIDO' }).map((d) => d.id)).toEqual(['d-005']);
    expect(filterDonations(donations, { projectId: 'salarios' }).map((d) => d.id)).toEqual(['d-001']);
    expect(filterDonations(donations, { projectId: 'salarios', status: 'PENDIENTE' })).toEqual([]);
    expect(filterDonations(donations, { status: 'RECHAZADA' }).map((d) => d.id)).toEqual(['d-009']);
  });

  it('solo se desconfirman o rechazan donaciones no monetarias', () => {
    expect(canUnconfirm(byId('d-005'))).toBe(true);
    expect(canUnconfirm(byId('d-001'))).toBe(false); // dinero
    expect(canReject(byId('d-004'))).toBe(true);
    expect(canReject(byId('d-003'))).toBe(false); // dinero
    expect(canReject(byId('d-005'))).toBe(false); // ya recibida
  });

  it('un certificado anulado no se reenvía', () => {
    expect(canResendCertificate({ ...byId('d-005'), certificateStatus: 'ANULADO' })).toBe(false);
  });

  it('filtra las recibidas con saldo sin asignar', () => {
    expect(filterDonations(donations, { unassigned: true }).map((d) => d.id)).toEqual(['d-002', 'd-008']);
  });

  it('valida el monto y el destino de un reparto', () => {
    const dinero = projects.find((p) => p.id === 'salarios')!;
    expect(validateAllocation(byId('d-002'), dinero, '700.5')).toEqual([]);
    expect(validateAllocation(byId('d-002'), dinero, '700.6')).toEqual(['El monto supera lo que falta por repartir']);
    expect(validateAllocation(byId('d-002'), dinero, '0')).toHaveLength(1);
    expect(validateAllocation(byId('d-002'), dinero, 'abc')).toHaveLength(1);
    expect(validateAllocation(byId('d-003'), dinero, '10')).toContain('Solo se reparten donaciones recibidas');
    expect(validateAllocation(byId('d-004'), dinero, '10').length).toBeGreaterThan(1);
  });

  it('un proyecto desactivado no recibe repartos', () => {
    const antiguo = { ...projects[0], active: false };
    expect(validateAllocation(byId('d-002'), antiguo, '10')).toContain(
      'El proyecto está desactivado o no acepta este tipo de donación',
    );
  });

  it('valida el formulario de proyecto', () => {
    expect(validateProjectInput({ name: 'ab', description: '', acceptedTypes: [] })).toHaveLength(3);
    expect(validateProjectInput({ name: 'Huerta', description: 'Verduras', acceptedTypes: ['ESPECIE'] })).toEqual([]);
  });
});
