import { usePublicApi } from '../../DashboardsProvider';
import { useAsync } from '../../shared/state/use-async';

/** HU-12: en qué se usará el dinero. */
export function useFundUsage() {
  const api = usePublicApi();
  return useAsync(() => api.getFundUsage(), [api]);
}
