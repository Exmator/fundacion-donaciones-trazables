import type { ReactNode } from 'react';
import { AsyncView } from '../../shared/state/AsyncView';
import { usePublicTotal } from '../hooks/usePublicTotal';
import type { TotalView } from '../model/view-models';

interface TotalDonatedProps {
  pollMs?: number;
  /** Reemplaza el marcado por defecto con el diseño de la interfaz. */
  render?: (view: TotalView) => ReactNode;
}

export function TotalDonated({ pollMs, render }: TotalDonatedProps) {
  const total = usePublicTotal({ pollMs });
  const { view } = total;
  return (
    <AsyncView status={total.status} hasData={!!view} onRetry={total.reload}>
      {view &&
        (render ? (
          render(view)
        ) : (
          <section className="total-donated" aria-label="Total donado">
            <h2 className="total-donated__program">{view.programName}</h2>
            <p className="total-donated__amount">{view.amountLabel}</p>
            <p className="total-donated__count">{view.paymentsLabel}</p>
            <small className="total-donated__updated">Actualizado: {view.updatedAtLabel}</small>
          </section>
        ))}
    </AsyncView>
  );
}
