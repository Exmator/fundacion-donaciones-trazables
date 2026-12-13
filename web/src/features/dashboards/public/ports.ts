import type {
  FundUsageItemDto,
  TotalDonatedDto,
  TransactionPageDto,
  TransactionQueryDto,
} from '../shared/dto/public.dto';

/** Todo lo que necesita el tablero público. Se implementa con Horizon o con datos de prueba. */
export interface PublicDashboardApi {
  getTotalDonated(): Promise<TotalDonatedDto>;
  listTransactions(query?: TransactionQueryDto): Promise<TransactionPageDto>;
  getFundUsage(): Promise<FundUsageItemDto[]>;
}
