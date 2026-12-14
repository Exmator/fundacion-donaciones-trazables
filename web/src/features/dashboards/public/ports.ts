import type {
  FundUsageItemDto,
  PublicProjectsDto,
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

/** De dónde salen los proyectos y sus montos repartidos (la cadena no los guarda). */
export interface PublicProjectsSource {
  getProjects(): Promise<PublicProjectsDto>;
}
