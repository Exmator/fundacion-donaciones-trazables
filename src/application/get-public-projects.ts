import { summarizeAllocations, type PublicProjectsDto } from '../domain/admin-rules';
import type { AdminReadModel } from './ports';

/** HU-12 y HU-26: cuánto declara la fundación en cada proyecto. Solo montos agregados. */
export class GetPublicProjects {
  constructor(private readonly data: AdminReadModel) {}

  async execute(): Promise<PublicProjectsDto> {
    const projects = await this.data.listProjects();
    const summary = summarizeAllocations(await this.data.listDonations(), projects);
    return {
      // Un proyecto desactivado sigue visible si ya tiene dinero, para que las cuentas cuadren.
      projects: projects.flatMap((project, index) => {
        const allocatedXlm = summary.projects[index].total.amountXlm;
        if (!project.active && allocatedXlm === '0') return [];
        return [{ id: project.id, name: project.name, description: project.description, allocatedXlm }];
      }),
      unassignedXlm: summary.unassigned.amountXlm,
    };
  }
}
