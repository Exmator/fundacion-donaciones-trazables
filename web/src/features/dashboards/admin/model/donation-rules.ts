import type {
  AdminDonationDto,
  DonationQueryDto,
  DonationTypeDto,
} from '../../shared/dto/donation.dto';
import type { ProjectDto, ProjectInputDto } from '../../shared/dto/project.dto';
import { xlmToStroops } from '../../shared/format/stroops';
import { unassignedXlm } from './allocations';

const XLM_AMOUNT = /^\d+(\.\d{1,7})?$/;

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

/** Desconfirmar: una donación no monetaria recibida vuelve a pendiente. */
export function canUnconfirm(donation: AdminDonationDto): boolean {
  return donation.type !== 'DINERO' && donation.status === 'RECIBIDA';
}

/** Rechazar: el administrador descarta una donación no monetaria pendiente. */
export function canReject(donation: AdminDonationDto): boolean {
  return donation.type !== 'DINERO' && donation.status === 'PENDIENTE';
}

/** HU-21: se puede reenviar si el certificado existe o falló; uno anulado no se reenvía. */
export function canResendCertificate(donation: AdminDonationDto): boolean {
  return donation.certificateStatus !== 'NO_GENERADO' && donation.certificateStatus !== 'ANULADO';
}

/** HU-24: errores (en español) al repartir `amountXlm` de una donación a un proyecto. */
export function validateAllocation(
  donation: AdminDonationDto,
  project: ProjectDto,
  amountXlm: string,
): string[] {
  const errors: string[] = [];
  const amount = amountXlm.trim();
  if (donation.status !== 'RECIBIDA') errors.push('Solo se reparten donaciones recibidas');
  if (!donation.amountXlm) errors.push('Solo se reparten donaciones en dinero');
  if (!canAssignToProject(donation.type, project)) {
    errors.push('El proyecto está desactivado o no acepta este tipo de donación');
  }
  if (!XLM_AMOUNT.test(amount) || xlmToStroops(amount) === 0n) {
    errors.push('Escribe un monto en XLM mayor que cero, con hasta 7 decimales');
  } else if (xlmToStroops(amount) > xlmToStroops(unassignedXlm(donation))) {
    errors.push('El monto supera lo que falta por repartir');
  }
  return errors;
}

export function filterDonations(donations: AdminDonationDto[], query: DonationQueryDto): AdminDonationDto[] {
  return donations.filter(
    (d) =>
      (!query.status || d.status === query.status) &&
      (!query.certificateStatus || d.certificateStatus === query.certificateStatus) &&
      (!query.projectId || d.allocations.some((a) => a.projectId === query.projectId)) &&
      (!query.type || d.type === query.type) &&
      (!query.unassigned || unassignedXlm(d) !== '0'),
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
