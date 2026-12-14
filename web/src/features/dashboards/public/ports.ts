import type {
  PublicProjectsDto,
  TotalDonatedDto,
  TransactionPageDto,
  TransactionQueryDto,
} from '../shared/dto/public.dto';

/** Todo lo que necesita el tablero público. Se implementa con Horizon o con datos de prueba. */
export interface PublicDashboardApi {
  getTotalDonated(): Promise<TotalDonatedDto>;
  listTransactions(query?: TransactionQueryDto): Promise<TransactionPageDto>;
  /** Proyectos del programa con lo que la fundación declara repartido (HU-12, HU-26). */
  getProjects(): Promise<PublicProjectsDto>;
}

/** De dónde salen los proyectos y sus montos repartidos (la cadena no los guarda). */
export interface PublicProjectsSource {
  getProjects(): Promise<PublicProjectsDto>;
}
