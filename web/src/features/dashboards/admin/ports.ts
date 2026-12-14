import type { AdminSessionDto, LoginRequestDto } from '../shared/dto/auth.dto';
import type {
  AdminDonationDto,
  AllocationInputDto,
  AssignmentChangeDto,
  DonationQueryDto,
} from '../shared/dto/donation.dto';
import type { DonorDetailDto, DonorSummaryDto } from '../shared/dto/donor.dto';
import type {
  AllocationSummaryDto,
  ProjectDto,
  ProjectInputDto,
  ProjectSummaryDto,
} from '../shared/dto/project.dto';

// Interfaces pequeñas: cada pantalla depende solo de lo que usa.

export interface AdminAuthApi {
  login(credentials: LoginRequestDto): Promise<AdminSessionDto>;
  logout(): Promise<void>;
  /** Devuelve null si no hay sesión activa. */
  getSession(): Promise<AdminSessionDto | null>;
}

export interface AdminDonationsApi {
  list(query?: DonationQueryDto): Promise<AdminDonationDto[]>;
  assignProject(donationId: string, projectId: string): Promise<AdminDonationDto>;
  /** Solo especie, objetos y servicio; el dinero pasa a recibida al confirmarse en Stellar. */
  markReceived(donationId: string): Promise<AdminDonationDto>;
  /** Reparte parte de una donación recibida a un proyecto (HU-24). El resto queda "Sin asignar". */
  allocate(donationId: string, allocation: AllocationInputDto): Promise<AdminDonationDto>;
  /** Una donación no monetaria recibida vuelve a pendiente. */
  unconfirm(donationId: string): Promise<AdminDonationDto>;
  /** Descarta una donación no monetaria pendiente. */
  reject(donationId: string): Promise<AdminDonationDto>;
  resendCertificate(donationId: string): Promise<AdminDonationDto>;
  assignmentHistory(donationId: string): Promise<AssignmentChangeDto[]>;
}

export interface AdminDonorsApi {
  list(): Promise<DonorSummaryDto[]>;
  get(documentId: string): Promise<DonorDetailDto>;
}

export interface AdminProjectsApi {
  list(): Promise<ProjectDto[]>;
  save(input: ProjectInputDto): Promise<ProjectDto>;
  setActive(projectId: string, active: boolean): Promise<ProjectDto>;
  summarize(): Promise<ProjectSummaryDto[]>;
  /** HU-25 y HU-26: repartido por proyecto, sin asignar y pendiente. */
  summarizeAllocations(): Promise<AllocationSummaryDto>;
}

export interface AdminApis {
  auth: AdminAuthApi;
  donations: AdminDonationsApi;
  donors: AdminDonorsApi;
  projects: AdminProjectsApi;
}
