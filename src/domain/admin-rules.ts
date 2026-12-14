// Reglas y contratos que escribieron los tableros (épicas 3 y 4). El backend los reutiliza para que
// la pantalla y el servidor apliquen exactamente lo mismo. Este es el único punto de acoplamiento.
export {
  filterDonations,
  validateAllocation,
  validateProjectInput,
} from '../../web/src/features/dashboards/admin/model/donation-rules';
export {
  donationsOfDonor,
  groupDonors,
  normalizeDocumentId,
} from '../../web/src/features/dashboards/admin/model/group-donors';
export { summarizeAllocations } from '../../web/src/features/dashboards/admin/model/summarize-by-project';
export type * from '../../web/src/features/dashboards/shared/dto/donation.dto';
export type * from '../../web/src/features/dashboards/shared/dto/donor.dto';
export type * from '../../web/src/features/dashboards/shared/dto/project.dto';
export type * from '../../web/src/features/dashboards/shared/dto/public.dto';
