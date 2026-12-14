import type { AdminDonationDto, AllocationDto, AssignmentChangeDto } from '../../shared/dto/donation.dto';
import type { ProjectDto } from '../../shared/dto/project.dto';
import { donationsOfDonor, groupDonors, normalizeDocumentId } from '../model/group-donors';
import { stroopsToXlm, xlmToStroops } from '../../shared/format/stroops';
import {
  canAssignToProject, canMarkReceived, canReject, canResendCertificate, canUnconfirm,
  filterDonations, validateAllocation, validateProjectInput,
} from '../model/donation-rules';
import { summarizeAllocations, summarizeByProject } from '../model/summarize-by-project';
import type { AdminApis } from '../ports';
import { seedDonations, seedProjects } from './mock-admin-seed';
import { UnauthorizedError } from './http-client';

export const MOCK_ADMIN_EMAIL = 'admin@fundacion.test';
export const MOCK_ADMIN_PASSWORD = 'demo1234';

/** Implementación en memoria con las mismas reglas del negocio, para desarrollar sin backend. */
export function createMockAdminApis(options: { latencyMs?: number } = {}): AdminApis {
  let signedIn = false;
  let projects: ProjectDto[] = seedProjects();
  let donations: AdminDonationDto[] = seedDonations();
  const history: AssignmentChangeDto[] = [];

  const guard = async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, options.latencyMs ?? 0));
    if (!signedIn) throw new UnauthorizedError();
  };
  const findDonation = (id: string) => {
    const found = donations.find((d) => d.id === id);
    if (!found) throw new Error('Donación no encontrada');
    return found;
  };
  const findProject = (id: string) => {
    const found = projects.find((p) => p.id === id);
    if (!found) throw new Error('Proyecto no encontrado');
    return found;
  };
  const replaceDonation = (next: AdminDonationDto) => {
    donations = donations.map((d) => (d.id === next.id ? next : d));
    return next;
  };

  return {
    auth: {
      async login({ email, password }) {
        if (email !== MOCK_ADMIN_EMAIL || password !== MOCK_ADMIN_PASSWORD) {
          throw new Error('Credenciales inválidas');
        }
        signedIn = true;
        return { email };
      },
      async logout() {
        signedIn = false;
      },
      async getSession() {
        return signedIn ? { email: MOCK_ADMIN_EMAIL } : null;
      },
    },
    donations: {
      async list(query = {}) {
        await guard();
        return filterDonations(donations, query);
      },
      async assignProject(donationId, projectId) {
        await guard();
        const donation = findDonation(donationId);
        const project = findProject(projectId);
        if (!canAssignToProject(donation.type, project)) {
          throw new Error('Ese proyecto no acepta este tipo de donación o está desactivado');
        }
        if (donation.projectId === projectId) return donation;
        history.push({ donationId, fromProjectId: donation.projectId, toProjectId: projectId, changedAt: new Date().toISOString(), changedBy: MOCK_ADMIN_EMAIL });
        return replaceDonation({ ...donation, projectId, projectName: project.name });
      },
      async markReceived(donationId) {
        await guard();
        const donation = findDonation(donationId);
        if (!canMarkReceived(donation)) throw new Error('Esta donación no se puede marcar como recibida manualmente');
        return replaceDonation({ ...donation, status: 'RECIBIDA', receivedAt: new Date().toISOString(), certificateStatus: 'GENERADO' });
      },
      async allocate(donationId, { projectId, amountXlm }) {
        await guard();
        const donation = findDonation(donationId);
        const errors = validateAllocation(donation, findProject(projectId), amountXlm);
        if (errors.length) throw new Error(errors.join('. '));
        const allocation: AllocationDto = {
          projectId,
          projectName: findProject(projectId).name,
          amountXlm: stroopsToXlm(xlmToStroops(amountXlm)),
          allocatedBy: MOCK_ADMIN_EMAIL,
          allocatedAt: new Date().toISOString(),
        };
        return replaceDonation({ ...donation, allocations: [...donation.allocations, allocation] });
      },
      async unconfirm(donationId) {
        await guard();
        const donation = findDonation(donationId);
        if (!canUnconfirm(donation)) throw new Error('Solo se desconfirman donaciones no monetarias recibidas');
        return replaceDonation({
          ...donation,
          status: 'PENDIENTE',
          receivedAt: null,
          certificateStatus: donation.certificateStatus === 'NO_GENERADO' ? 'NO_GENERADO' : 'ANULADO',
        });
      },
      async reject(donationId) {
        await guard();
        const donation = findDonation(donationId);
        if (!canReject(donation)) throw new Error('Solo se rechazan donaciones no monetarias pendientes');
        return replaceDonation({ ...donation, status: 'RECHAZADA' });
      },
      async resendCertificate(donationId) {
        await guard();
        const donation = findDonation(donationId);
        if (!canResendCertificate(donation)) throw new Error('Aún no hay certificado para reenviar');
        return replaceDonation({ ...donation, certificateStatus: 'ENVIADO' });
      },
      async assignmentHistory(donationId) {
        await guard();
        return history.filter((h) => h.donationId === donationId);
      },
    },
    donors: {
      async list() {
        await guard();
        return groupDonors(donations);
      },
      async get(documentId) {
        await guard();
        const summary = groupDonors(donations).find((d) => d.documentId === normalizeDocumentId(documentId));
        if (!summary) throw new Error('Donante no encontrado');
        return { ...summary, donations: donationsOfDonor(donations, documentId) };
      },
    },
    projects: {
      async list() {
        await guard();
        return projects;
      },
      async save(input) {
        await guard();
        const errors = validateProjectInput(input);
        if (errors.length) throw new Error(errors.join('. '));
        if (input.id) {
          const current = findProject(input.id);
          const next = { ...current, name: input.name, description: input.description, acceptedTypes: input.acceptedTypes };
          projects = projects.map((p) => (p.id === next.id ? next : p));
          return next;
        }
        const created: ProjectDto = { id: `p-${projects.length + 1}`, name: input.name, description: input.description, acceptedTypes: input.acceptedTypes, active: true, isDefault: false };
        projects = [...projects, created];
        return created;
      },
      async setActive(projectId, active) {
        await guard();
        const next = { ...findProject(projectId), active };
        projects = projects.map((p) => (p.id === projectId ? next : p));
        return next;
      },
      async summarizeAllocations() {
        await guard();
        return summarizeAllocations(donations, projects);
      },
      async summarize() {
        await guard();
        return summarizeByProject(donations, projects);
      },
    },
  };
}
