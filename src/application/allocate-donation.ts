import { validateAllocation, type AdminDonationDto, type AllocationInputDto } from '../domain/admin-rules';
import { NotFoundError, RuleError } from '../domain/errors';
import { stroopsToXlm, xlmToStroops } from '../domain/xlm';
import type { AdminReadModel, AllocationRepository, Clock } from './ports';

/** HU-24: reparte parte de una donación recibida a un proyecto. Un reparto no se modifica. */
export class AllocateDonation {
  constructor(
    private readonly data: AdminReadModel,
    private readonly allocations: AllocationRepository,
    private readonly clock: Clock,
  ) {}

  async execute(donationId: string, input: AllocationInputDto, adminEmail: string): Promise<AdminDonationDto> {
    const donation = await this.find(donationId);
    const project = (await this.data.listProjects()).find((p) => p.id === input.projectId);
    if (!project) throw new NotFoundError('Proyecto no encontrado');

    // Las mismas reglas que aplica la pantalla antes de enviar.
    const errors = validateAllocation(donation, project, input.amountXlm);
    if (errors.length > 0) throw new RuleError(errors.join('. '));

    const added = await this.allocations.addIfAvailable({
      donationId,
      projectId: project.id,
      amountXlm: stroopsToXlm(xlmToStroops(input.amountXlm.trim())),
      allocatedBy: adminEmail,
      allocatedAt: this.clock.now().toISOString(),
    });
    if (!added) throw new RuleError('El monto supera lo que falta por repartir');
    return this.find(donationId);
  }

  private async find(id: string): Promise<AdminDonationDto> {
    const donation = (await this.data.listDonations()).find((d) => d.id === id);
    if (!donation) throw new NotFoundError('Donación no encontrada');
    return donation;
  }
}
