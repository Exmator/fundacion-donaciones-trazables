import type { DonationTypeDto } from './donation.dto';

export interface ProjectDto {
  id: string;
  programId: string; // "Donación monetaria" es el programa; los proyectos son sus destinos
  name: string;
  description: string; // descripción pública
  acceptedTypes: DonationTypeDto[];
  active: boolean;
}

/** Crear (sin id) o editar (con id) un proyecto. */
export interface ProjectInputDto {
  id?: string;
  programId?: string; // si se omite, el backend usa el programa por defecto (en el MVP solo hay uno)
  name: string;
  description: string;
  acceptedTypes: DonationTypeDto[];
}

export interface AmountBucketDto {
  count: number;
  valueCop: number;
  amountXlm: string;
}

/** Lo repartido a un proyecto, en total y por tipo de donación. */
export interface ProjectTotalsDto {
  projectId: string;
  projectName: string;
  total: AmountBucketDto;
  byType: { type: DonationTypeDto; total: AmountBucketDto }[];
}

/**
 * HU-25 y HU-26: lo repartido por proyecto, lo recibido que falta repartir
 * y lo pendiente (que aún no se puede repartir).
 */
export interface AllocationSummaryDto {
  projects: ProjectTotalsDto[];
  unassigned: AmountBucketDto;
  pending: AmountBucketDto;
}
