import type {
  AdminDonationDto,
  DonationQueryDto,
  DonationTypeDto,
} from '../../shared/dto/donation.dto';
import type { ProjectDto, ProjectInputDto } from '../../shared/dto/project.dto';

/** HU-24: el proyecto debe estar activo y aceptar el tipo de la donación. */
export function canAssignToProject(type: DonationTypeDto, project: ProjectDto): boolean {
  return project.active && project.acceptedTypes.includes(type);
}

export function assignableProjects(donation: AdminDonationDto, projects: ProjectDto[]): ProjectDto[] {
  return projects.filter((p) => canAssignToProject(donation.type, p));
}

/** HU-22: el dinero pasa a recibida solo por confirmación en Stellar; lo demás lo marca el administrador. */
export function canMarkReceived(donation: AdminDonationDto): boolean {
  return donation.type !== 'DINERO' && donation.status === 'PENDIENTE';
}

/** HU-21: se puede reenviar cuando ya existe (o falló) un certificado. */
export function canResendCertificate(donation: AdminDonationDto): boolean {
  return donation.certificateStatus !== 'NO_GENERADO';
}

export function filterDonations(donations: AdminDonationDto[], query: DonationQueryDto): AdminDonationDto[] {
  return donations.filter(
    (d) =>
      (!query.status || d.status === query.status) &&
      (!query.certificateStatus || d.certificateStatus === query.certificateStatus) &&
      (!query.projectId || d.projectId === query.projectId) &&
      (!query.type || d.type === query.type),
  );
}

/** HU-23: devuelve los errores de validación en español (lista vacía si es válido). */
export function validateProjectInput(input: ProjectInputDto): string[] {
  const errors: string[] = [];
  if (input.name.trim().length < 3) errors.push('El nombre debe tener al menos 3 caracteres');
  if (input.description.trim().length === 0) errors.push('Agrega una descripción');
  if (input.acceptedTypes.length === 0) errors.push('Elige al menos un tipo de donación');
  return errors;
}
