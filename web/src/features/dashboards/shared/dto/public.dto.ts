/** Total acumulado del programa. Sin metas ni porcentajes de avance (HU-11). */
export interface TotalDonatedDto {
  programName: string;
  amountXlm: string;
  paymentsCount: number;
  asOf: string; // ISO 8601
}

/** Transacción pública: ningún dato personal (HU-13). */
export interface PublicTransactionDto {
  id: string;
  hash: string;
  amountXlm: string;
  createdAt: string;
  walletShort: string; // identificador anónimo
  explorerUrl: string;
}

export interface TransactionQueryDto {
  cursor?: string;
  limit?: number;
}

export interface TransactionPageDto {
  items: PublicTransactionDto[];
  nextCursor: string | null;
}

/** Un proyecto del programa con lo que la fundación declara repartido (HU-12 y HU-26). */
export interface PublicProjectDto {
  id: string;
  name: string;
  description: string;
  allocatedXlm: string | null; // null si aún no se conoce el monto
}

export interface PublicProjectsDto {
  projects: PublicProjectDto[];
  unassignedXlm: string | null; // recibido que falta repartir; null si no se conoce
}

export interface FundUsageItemDto {
  id: string;
  title: string;
  description: string;
}
