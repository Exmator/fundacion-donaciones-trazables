import { useCallback, useState } from 'react';
import { usePublicApi } from '../../DashboardsProvider';
import type { PublicTransactionDto } from '../../shared/dto/public.dto';
import { useAsync } from '../../shared/state/use-async';
import { toTransactionView } from '../model/view-models';

interface ExtraPages {
  items: PublicTransactionDto[];
  nextCursor: string | null | undefined; // undefined = aún no se cargó otra página
}

/** HU-13: transacciones de la más reciente a la más antigua, con paginación. */
export function usePublicTransactions(options: { pageSize?: number } = {}) {
  const { pageSize = 20 } = options;
  const api = usePublicApi();
  const first = useAsync(() => api.listTransactions({ limit: pageSize }), [api, pageSize]);
  const [extra, setExtra] = useState<ExtraPages>({ items: [], nextCursor: undefined });
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const nextCursor = extra.nextCursor !== undefined ? extra.nextCursor : (first.data?.nextCursor ?? null);

  const loadMore = useCallback(async () => {
    if (!nextCursor) return;
    setLoadingMore(true);
    setLoadMoreError(null);
    try {
      const page = await api.listTransactions({ cursor: nextCursor, limit: pageSize });
      setExtra((prev) => ({ items: [...prev.items, ...page.items], nextCursor: page.nextCursor }));
    } catch {
      setLoadMoreError('No se pudieron cargar más transacciones');
    } finally {
      setLoadingMore(false);
    }
  }, [api, nextCursor, pageSize]);

  const reload = useCallback(() => {
    setExtra({ items: [], nextCursor: undefined });
    first.reload();
  }, [first.reload]); // eslint-disable-line react-hooks/exhaustive-deps

  const items = [...(first.data?.items ?? []), ...extra.items].map(toTransactionView);
  return {
    status: first.status,
    hasData: first.data !== undefined,
    items,
    hasMore: nextCursor !== null,
    loadMore,
    loadingMore,
    loadMoreError,
    reload,
  };
}
