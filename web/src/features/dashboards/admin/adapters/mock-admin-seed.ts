import type { AdminDonationDto } from '../../shared/dto/donation.dto';
import type { ProjectDto } from '../../shared/dto/project.dto';

// Datos 100 % ficticios: personas, documentos y hashes inventados.

export const fakeHash = (n: number): string => n.toString(16).padStart(64, '0');

export function seedProjects(): ProjectDto[] {
  return [
    { id: 'p-dinero', name: 'Donación monetaria', description: 'Programa público del MVP', acceptedTypes: ['DINERO'], active: true, isDefault: true },
    { id: 'p-comedor', name: 'Comedor comunitario', description: 'Alimentos y apoyo económico', acceptedTypes: ['DINERO', 'ESPECIE'], active: true, isDefault: false },
    { id: 'p-ropa', name: 'Ropa y juguetes', description: 'Objetos para las familias', acceptedTypes: ['OBJETOS'], active: true, isDefault: false },
    { id: 'p-voluntariado', name: 'Voluntariado', description: 'Talleres y acompañamiento', acceptedTypes: ['SERVICIO'], active: true, isDefault: false },
    { id: 'p-antiguo', name: 'Campaña 2025', description: 'Cerrada', acceptedTypes: ['DINERO'], active: false, isDefault: false },
  ];
}

const ADMIN = 'admin@fundacion.test';
const NON_MONEY = { programId: 'EX', programName: 'Donaciones no monetarias (ficticio)' } as const;

const allocation = (projectId: string, projectName: string, amountXlm: string, allocatedAt: string) => ({
  projectId,
  projectName,
  amountXlm,
  allocatedBy: ADMIN,
  allocatedAt,
});

const laura = { documentId: '1000000001', name: 'Laura Ficticia', personType: 'NATURAL' } as const;
const carlos = { documentId: '1000000002', name: 'Carlos Prueba', personType: 'NATURAL' } as const;
const ana = { documentId: '1000000003', name: 'Ana Simulada', personType: 'NATURAL' } as const;
const ejemplo = { documentId: '900000001-1', name: 'Fundación Ejemplo SAS', personType: 'JURIDICA' } as const;
const demo = { documentId: '900000002-2', name: 'Comercial Demo SAS', personType: 'JURIDICA' } as const;

function donation(
  partial: Partial<AdminDonationDto> & Pick<AdminDonationDto, 'id' | 'type' | 'donor' | 'createdAt'>,
): AdminDonationDto {
  return {
    programId: 'DM',
    programName: 'Donación monetaria',
    allocations: [],
    description: '',
    quantity: null,
    amountXlm: null,
    valueCop: null,
    txHash: null,
    projectId: 'p-dinero',
    projectName: 'Donación monetaria',
    status: 'PENDIENTE',
    certificateStatus: 'NO_GENERADO',
    receivedAt: null,
    ...partial,
  };
}

export function seedDonations(): AdminDonationDto[] {
  return [
    donation({ id: 'd-001', type: 'DINERO', donor: laura, description: 'Donación en XLM', amountXlm: '250', valueCop: 250000, txHash: fakeHash(1), status: 'RECIBIDA', certificateStatus: 'ENVIADO', allocations: [allocation('salarios', 'Salarios', '150', '2026-12-02T10:00:00Z'), allocation('servicios-arriendo', 'Servicios y arriendo', '100', '2026-12-02T10:05:00Z')], createdAt: '2026-12-01T15:20:00Z', receivedAt: '2026-12-01T15:21:00Z' }),
    donation({ id: 'd-002', type: 'DINERO', donor: ejemplo, description: 'Donación en XLM', amountXlm: '1200.5', valueCop: 1200500, txHash: fakeHash(2), status: 'RECIBIDA', certificateStatus: 'GENERADO', allocations: [allocation('seguridad-social', 'Seguridad social', '500', '2026-12-04T09:00:00Z')], createdAt: '2026-12-03T09:30:00Z', receivedAt: '2026-12-03T09:31:00Z' }),
    donation({ id: 'd-003', type: 'DINERO', donor: { ...laura, documentId: '1.000.000.001' }, description: 'Donación en XLM', amountXlm: '75', valueCop: 75000, txHash: fakeHash(3), createdAt: '2026-12-10T14:05:00Z' }),
    donation({ id: 'd-004', ...NON_MONEY, type: 'ESPECIE', donor: carlos, description: 'Arroz y lentejas (kg)', quantity: 40, valueCop: 320000, projectId: 'p-comedor', projectName: 'Comedor comunitario', createdAt: '2026-12-06T10:00:00Z' }),
    donation({ id: 'd-005', ...NON_MONEY, type: 'ESPECIE', donor: carlos, description: 'Mercados completos', quantity: 12, valueCop: 540000, projectId: 'p-comedor', projectName: 'Comedor comunitario', status: 'RECIBIDA', certificateStatus: 'FALLIDO', createdAt: '2026-12-07T16:10:00Z', receivedAt: '2026-12-08T08:00:00Z' }),
    donation({ id: 'd-006', ...NON_MONEY, type: 'OBJETOS', donor: demo, description: 'Juguetes didácticos', quantity: 25, valueCop: 400000, projectId: 'p-ropa', projectName: 'Ropa y juguetes', status: 'RECIBIDA', certificateStatus: 'GENERADO', createdAt: '2026-12-04T13:00:00Z', receivedAt: '2026-12-05T09:00:00Z' }),
    donation({ id: 'd-007', ...NON_MONEY, type: 'SERVICIO', donor: ana, description: 'Taller de lectura (horas)', quantity: 4, projectId: 'p-voluntariado', projectName: 'Voluntariado', createdAt: '2026-12-09T11:00:00Z' }),
    donation({ id: 'd-008', type: 'DINERO', donor: ana, description: 'Donación en XLM', amountXlm: '30', valueCop: 30000, txHash: fakeHash(8), status: 'RECIBIDA', certificateStatus: 'ENVIADO', createdAt: '2026-12-02T18:00:00Z', receivedAt: '2026-12-02T18:01:00Z' }),
  ];
}
