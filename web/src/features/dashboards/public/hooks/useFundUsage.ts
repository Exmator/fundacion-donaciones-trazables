import { usePublicApi } from '../../DashboardsProvider';
import { useAsync } from '../../shared/state/use-async';
import { toProjectsView } from '../model/view-models';

/** HU-12 y HU-26: en qué se usa el dinero, con el monto repartido a cada proyecto. */
export function useFundUsage() {
  const api = usePublicApi();
  const result = useAsync(() => api.getProjects(), [api]);
  return { ...result, view: result.data ? toProjectsView(result.data) : undefined };
}
