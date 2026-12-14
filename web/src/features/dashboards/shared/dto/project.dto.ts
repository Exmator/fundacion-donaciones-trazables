import type { DonationTypeDto } from './donation.dto';

export interface ProjectDto {
  id: string;
  name: string;
  description: string;
  acceptedTypes: DonationTypeDto[];
  active: boolean;
  isDefault: boolean; // proyecto por defecto del programa público "Donación monetaria"
}

/** Crear (sin id) o editar (con id) un proyecto. */
export interface ProjectInputDto {
  id?: string;
  name: string;
  description: string;
  acceptedTypes: DonationTypeDto[];
}

export interface AmountBucketDto {
  count: number;
  valueCop: number;
  amountXlm: string;
}

export interface TypeSummaryDto {
  type: DonationTypeDto;
  received: AmountBucketDto;
  pending: AmountBucketDto;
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

/** Totales por proyecto y por tipo, separando pendientes de recibidas (HU-25). */
export interface ProjectSummaryDto {
  projectId: string;
  projectName: string;
  received: AmountBucketDto;
  pending: AmountBucketDto;
  byType: TypeSummaryDto[];
}
