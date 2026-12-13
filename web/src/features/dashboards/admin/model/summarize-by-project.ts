import { DONATION_TYPES, type AdminDonationDto, type DonationTypeDto } from '../../shared/dto/donation.dto';
import type {
  AmountBucketDto,
  ProjectDto,
  ProjectSummaryDto,
  TypeSummaryDto,
} from '../../shared/dto/project.dto';
import { addXlm } from '../../shared/format/stroops';

const emptyBucket = (): AmountBucketDto => ({ count: 0, valueCop: 0, amountXlm: '0' });

const addToBucket = (bucket: AmountBucketDto, d: AdminDonationDto): AmountBucketDto => ({
  count: bucket.count + 1,
  valueCop: bucket.valueCop + (d.valueCop ?? 0),
  amountXlm: d.amountXlm ? addXlm(bucket.amountXlm, d.amountXlm) : bucket.amountXlm,
});

/** Totales por proyecto y por tipo, separando pendientes de recibidas (HU-25). Incluye proyectos sin donaciones. */
export function summarizeByProject(
  donations: AdminDonationDto[],
  projects: ProjectDto[],
): ProjectSummaryDto[] {
  return projects.map((project) => {
    let received = emptyBucket();
    let pending = emptyBucket();
    const byType = new Map<DonationTypeDto, TypeSummaryDto>();

    for (const d of donations.filter((x) => x.projectId === project.id)) {
      const isReceived = d.status === 'RECIBIDA';
      if (isReceived) received = addToBucket(received, d);
      else pending = addToBucket(pending, d);

      const t = byType.get(d.type) ?? { type: d.type, received: emptyBucket(), pending: emptyBucket() };
      byType.set(
        d.type,
        isReceived
          ? { ...t, received: addToBucket(t.received, d) }
          : { ...t, pending: addToBucket(t.pending, d) },
      );
    }

    return {
      projectId: project.id,
      projectName: project.name,
      received,
      pending,
      byType: DONATION_TYPES.flatMap((type) => byType.get(type) ?? []),
    };
  });
}
