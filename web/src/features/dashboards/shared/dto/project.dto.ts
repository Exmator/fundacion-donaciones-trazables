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

/** Totales por proyecto y por tipo, separando pendientes de recibidas (HU-25). */
export interface ProjectSummaryDto {
  projectId: string;
  projectName: string;
  received: AmountBucketDto;
  pending: AmountBucketDto;
  byType: TypeSummaryDto[];
}
