import { usePublicApi } from '../../DashboardsProvider';
import { useAsync } from '../../shared/state/use-async';
import { toTotalView } from '../model/view-models';

/** HU-11: total acumulado del programa, calculado desde los pagos en Stellar. */
export function usePublicTotal(options: { pollMs?: number } = {}) {
  const api = usePublicApi();
  const result = useAsync(() => api.getTotalDonated(), [api], { pollMs: options.pollMs });
  return { ...result, view: result.data ? toTotalView(result.data) : undefined };
}
