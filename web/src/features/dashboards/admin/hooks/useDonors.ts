import { useAdminApis } from '../../DashboardsProvider';
import { useAsync } from '../../shared/state/use-async';

/** HU-20: donantes agrupados por cédula o NIT. */
export function useDonors() {
  const { donors } = useAdminApis();
  return useAsync(() => donors.list(), [donors]);
}

/** Donaciones individuales de un donante; no consulta nada si documentId es null. */
export function useDonorDetail(documentId: string | null) {
  const { donors } = useAdminApis();
  return useAsync(() => (documentId ? donors.get(documentId) : Promise.resolve(null)), [donors, documentId]);
}
