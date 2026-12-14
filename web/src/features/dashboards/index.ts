// Punto de entrada: lo único que necesita importar la interfaz.
export { DashboardsProvider } from './DashboardsProvider';
export { readDashboardsConfig, type DashboardsConfig } from './shared/config';

// Tablero público
export { PublicDashboard } from './public/PublicDashboard';
export { TotalDonated } from './public/components/TotalDonated';
export { FundUsageList } from './public/components/FundUsageList';
export { TransactionList } from './public/components/TransactionList';
export { usePublicTotal } from './public/hooks/usePublicTotal';
export { useFundUsage } from './public/hooks/useFundUsage';
export { usePublicTransactions } from './public/hooks/usePublicTransactions';
export { createHorizonPublicApi } from './public/adapters/horizon-public-api';
export { createMockPublicApi } from './public/adapters/mock-public-api';
export {
  createHttpPublicProjectsSource,
  createStaticProjectsSource,
  withFallback,
} from './public/adapters/projects-sources';

// Tablero privado
export { AdminDashboard } from './admin/AdminDashboard';
export { RequireAdmin } from './admin/components/RequireAdmin';
export { LoginForm } from './admin/components/LoginForm';
export { DonationsTable } from './admin/components/DonationsTable';
export { DonorsTable } from './admin/components/DonorsTable';
export { ProjectsManager } from './admin/components/ProjectsManager';
export { ProjectSummaryTable } from './admin/components/ProjectSummaryTable';
export { useAdminSession } from './admin/hooks/useAdminSession';
export { useDonations } from './admin/hooks/useDonations';
export { useDonors, useDonorDetail } from './admin/hooks/useDonors';
export { useProjects, useProjectSummaries } from './admin/hooks/useProjects';
export { createHttpAdminApis } from './admin/adapters/http-admin-api';
export { createHttpClient } from './admin/adapters/http-client';
export { createMockAdminApis, MOCK_ADMIN_EMAIL, MOCK_ADMIN_PASSWORD } from './admin/adapters/mock-admin-api';

// DTOs (contrato con el backend)
export * from './shared/dto/donation.dto';
export * from './shared/dto/project.dto';
export * from './shared/dto/donor.dto';
export * from './shared/dto/auth.dto';
export * from './shared/dto/public.dto';
