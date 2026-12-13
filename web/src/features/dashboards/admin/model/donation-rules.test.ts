import { describe, expect, it } from 'vitest';
import { seedDonations, seedProjects } from '../adapters/mock-admin-seed';
import {
  assignableProjects, canAssignToProject, canMarkReceived, canResendCertificate,
  filterDonations, validateProjectInput,
} from './donation-rules';

const donations = seedDonations();
const projects = seedProjects();
const byId = (id: string) => donations.find((d) => d.id === id)!;

describe('reglas de donaciones', () => {
  it('los alimentos no se pueden asignar a un proyecto solo en dinero', () => {
    const dinero = projects.find((p) => p.id === 'p-dinero')!;
    expect(canAssignToProject('ESPECIE', dinero)).toBe(false);
    expect(canAssignToProject('DINERO', dinero)).toBe(true);
  });

  it('un proyecto desactivado no recibe asignaciones', () => {
    const antiguo = projects.find((p) => p.id === 'p-antiguo')!;
    expect(canAssignToProject('DINERO', antiguo)).toBe(false);
    expect(assignableProjects(byId('d-001'), projects).map((p) => p.id)).toEqual(['p-dinero', 'p-comedor']);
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

  it('filtra por estado, certificado y proyecto', () => {
    expect(filterDonations(donations, { status: 'PENDIENTE' }).map((d) => d.id)).toEqual(['d-003', 'd-004', 'd-007']);
    expect(filterDonations(donations, { certificateStatus: 'FALLIDO' }).map((d) => d.id)).toEqual(['d-005']);
    expect(filterDonations(donations, { projectId: 'p-comedor', status: 'RECIBIDA' }).map((d) => d.id)).toEqual(['d-005']);
  });

  it('valida el formulario de proyecto', () => {
    expect(validateProjectInput({ name: 'ab', description: '', acceptedTypes: [] })).toHaveLength(3);
    expect(validateProjectInput({ name: 'Huerta', description: 'Verduras', acceptedTypes: ['ESPECIE'] })).toEqual([]);
  });
});
