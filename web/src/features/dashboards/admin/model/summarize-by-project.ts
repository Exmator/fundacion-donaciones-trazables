import { DONATION_TYPES, type AdminDonationDto, type DonationTypeDto } from '../../shared/dto/donation.dto';
import type {
  AllocationSummaryDto,
  AmountBucketDto,
  ProjectDto,
  ProjectSummaryDto,
  TypeSummaryDto,
} from '../../shared/dto/project.dto';
import { addXlm } from '../../shared/format/stroops';
import { canAllocate, unassignedXlm, valueCopOfAllocation, valueCopOfXlm } from './allocations';

const emptyBucket = (): AmountBucketDto => ({ count: 0, valueCop: 0, amountXlm: '0' });

const addToBucket = (bucket: AmountBucketDto, d: AdminDonationDto): AmountBucketDto => ({
  count: bucket.count + 1,
  valueCop: bucket.valueCop + (d.valueCop ?? 0),
  amountXlm: d.amountXlm ? addXlm(bucket.amountXlm, d.amountXlm) : bucket.amountXlm,
});

const addBuckets = (a: AmountBucketDto, b: AmountBucketDto): AmountBucketDto => ({
  count: a.count + b.count,
  valueCop: a.valueCop + b.valueCop,
  amountXlm: addXlm(a.amountXlm, b.amountXlm),
});

/**
 * HU-25 y HU-26: suma los repartos por proyecto (y por tipo), lo recibido sin repartir
 * y lo pendiente. Incluye los proyectos que aún no tienen repartos.
 */
export function summarizeAllocations(
  donations: AdminDonationDto[],
  projects: ProjectDto[],
): AllocationSummaryDto {
  const totals = projects.map((project) => {
    let total = emptyBucket();
    const byType = new Map<DonationTypeDto, AmountBucketDto>();
    for (const d of donations) {
      for (const a of d.allocations.filter((x) => x.projectId === project.id)) {
        const piece = { count: 1, valueCop: valueCopOfAllocation(d, a), amountXlm: a.amountXlm };
        total = addBuckets(total, piece);
        byType.set(d.type, addBuckets(byType.get(d.type) ?? emptyBucket(), piece));
      }
    }
    return {
      projectId: project.id,
      projectName: project.name,
      total,
      byType: DONATION_TYPES.flatMap((type) => {
        const typeTotal = byType.get(type);
        return typeTotal ? [{ type, total: typeTotal }] : [];
      }),
    };
  });

  let unassigned = emptyBucket();
  let pending = emptyBucket();
  for (const d of donations) {
    if (d.status === 'PENDIENTE') pending = addToBucket(pending, d);
    else if (canAllocate(d)) {
      const left = unassignedXlm(d);
      unassigned = addBuckets(unassigned, { count: 1, valueCop: valueCopOfXlm(d, left), amountXlm: left });
    }
  }
  return { projects: totals, unassigned, pending };
}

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
