import type { ReactNode } from 'react';
import { AsyncView } from '../../shared/state/AsyncView';
import { usePublicTransactions } from '../hooks/usePublicTransactions';

type TransactionsVm = ReturnType<typeof usePublicTransactions>;

interface TransactionListProps {
  pageSize?: number;
  render?: (vm: TransactionsVm) => ReactNode;
}

/** Lista estilo explorador de bloques: hash, monto, fecha y wallet acortada. Sin datos personales. */
export function TransactionList({ pageSize, render }: TransactionListProps) {
  const vm = usePublicTransactions({ pageSize });
  return (
    <AsyncView status={vm.status} hasData={vm.hasData} onRetry={vm.reload}>
      {render ? (
        render(vm)
      ) : (
        <section className="tx-list" aria-label="Transacciones">
          <h2>Transacciones verificables</h2>
          {vm.items.length === 0 && <p>Aún no hay donaciones registradas.</p>}
          <ol className="tx-list__items">
            {vm.items.map((tx) => (
              <li key={tx.key} className="tx-list__item">
                <a href={tx.explorerUrl} target="_blank" rel="noopener noreferrer" title={tx.hash}>
                  <code className="tx-list__hash">{tx.hashShort}</code>
                </a>
                <span className="tx-list__amount">{tx.amountLabel}</span>
                <time className="tx-list__date">{tx.dateLabel}</time>
                <span className="tx-list__wallet">De {tx.wallet}</span>
              </li>
            ))}
          </ol>
          {vm.loadMoreError && <p role="alert">{vm.loadMoreError}</p>}
          {vm.hasMore && (
            <button type="button" onClick={() => void vm.loadMore()} disabled={vm.loadingMore}>
              {vm.loadingMore ? 'Cargando…' : 'Cargar más'}
            </button>
          )}
        </section>
      )}
    </AsyncView>
  );
}
