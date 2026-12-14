import { randomUUID } from 'node:crypto';
import { validateProjectInput, type ProjectDto, type ProjectInputDto } from '../domain/admin-rules';
import { DONATION_TYPES } from '../domain/donation';
import { NotFoundError, RuleError } from '../domain/errors';
import { MONEY_PROGRAM, PROGRAMS } from '../domain/program';
import type { AdminReadModel, ProjectRepository } from './ports';

const MAX_NAME = 80;
const MAX_DESCRIPTION = 500; // se publica en el tablero

/** HU-23: crear, editar y desactivar proyectos. No se borran: conservan su historial. */
export class ManageProjects {
  constructor(
    private readonly data: AdminReadModel,
    private readonly projects: ProjectRepository,
  ) {}

  async save(input: ProjectInputDto): Promise<ProjectDto> {
    const name = input.name.trim();
    const description = input.description.trim();
    const acceptedTypes = [...new Set(input.acceptedTypes)];
    const errors = validateProjectInput({ name, description, acceptedTypes });
    if (name.length > MAX_NAME) errors.push(`El nombre admite máximo ${MAX_NAME} caracteres`);
    if (description.length > MAX_DESCRIPTION) {
      errors.push(`La descripción admite máximo ${MAX_DESCRIPTION} caracteres`);
    }
    if (acceptedTypes.some((type) => !DONATION_TYPES.includes(type))) errors.push('Tipo de donación desconocido');
    if (errors.length > 0) throw new RuleError(errors.join('. '));

    if (input.id) {
      const next = { ...(await this.find(input.id)), name, description, acceptedTypes };
      await this.projects.update(next);
      return next;
    }
    const programId = input.programId ?? MONEY_PROGRAM.code;
    if (!PROGRAMS.some((program) => program.code === programId)) throw new RuleError('Programa desconocido');
    const created = { id: randomUUID(), programId, name, description, acceptedTypes, active: true };
    await this.projects.insert(created);
    return created;
  }

  async setActive(id: string, active: boolean): Promise<ProjectDto> {
    const next = { ...(await this.find(id)), active };
    if (active) await this.projects.update(next);
    else if (!(await this.projects.deactivateIfUnused(id))) {
      throw new RuleError('No se puede desactivar un proyecto con dinero asignado');
    }
    return next;
  }

  private async find(id: string): Promise<ProjectDto> {
    const project = (await this.data.listProjects()).find((p) => p.id === id);
    if (!project) throw new NotFoundError('Proyecto no encontrado');
    return project;
  }
}
