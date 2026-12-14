import { useCallback, useState } from 'react';
import { useAdminApis } from '../../DashboardsProvider';
import type { AllocationInputDto, DonationQueryDto } from '../../shared/dto/donation.dto';
import { useAsync } from '../../shared/state/use-async';

/** HU-17, 21, 22, 24, 25: listado con filtros y acciones sobre cada donación. */
export function useDonations(initialQuery: DonationQueryDto = {}) {
  const { donations } = useAdminApis();
  const [query, setQuery] = useState<DonationQueryDto>(initialQuery);
  const list = useAsync(() => donations.list(query), [donations, JSON.stringify(query)]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const { reload } = list;

  const run = useCallback(
    async (id: string, action: () => Promise<unknown>): Promise<boolean> => {
      setBusyId(id);
      setActionError(null);
      try {
        await action();
        reload();
        return true;
      } catch (error) {
        setActionError(error instanceof Error ? error.message : 'No se pudo completar la acción');
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [reload],
  );

  return {
    ...list,
    query,
    setQuery,
    busyId,
    actionError,
    assignProject: (id: string, projectId: string) => run(id, () => donations.assignProject(id, projectId)),
    markReceived: (id: string) => run(id, () => donations.markReceived(id)),
    /** Devuelve true si el reparto se guardó, para que el formulario se limpie. */
    allocate: (id: string, allocation: AllocationInputDto) => run(id, () => donations.allocate(id, allocation)),
    unconfirm: (id: string) => run(id, () => donations.unconfirm(id)),
    reject: (id: string) => run(id, () => donations.reject(id)),
    resendCertificate: (id: string) => run(id, () => donations.resendCertificate(id)),
  };
}
