import type { AdminDonationDto, PersonTypeDto } from './donation.dto';

/** Donante agrupado por cédula o NIT (HU-20). Los totales cuentan solo donaciones recibidas. */
export interface DonorSummaryDto {
  documentId: string;
  name: string;
  personType: PersonTypeDto;
  donationsCount: number; // todas las donaciones del donante
  receivedValueCop: number;
  receivedXlm: string;
}

export interface DonorDetailDto extends DonorSummaryDto {
  donations: AdminDonationDto[];
}
