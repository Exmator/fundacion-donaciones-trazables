import type { AdminSessionDto, LoginRequestDto } from '../shared/dto/auth.dto';
import type {
  AdminDonationDto,
  AssignmentChangeDto,
  DonationQueryDto,
} from '../shared/dto/donation.dto';
import type { DonorDetailDto, DonorSummaryDto } from '../shared/dto/donor.dto';
import type { ProjectDto, ProjectInputDto, ProjectSummaryDto } from '../shared/dto/project.dto';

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
}

export interface AdminApis {
  auth: AdminAuthApi;
  donations: AdminDonationsApi;
  donors: AdminDonorsApi;
  projects: AdminProjectsApi;
}
