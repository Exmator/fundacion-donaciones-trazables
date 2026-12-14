import type { ReactNode } from 'react';
import { AsyncView } from '../../shared/state/AsyncView';
import { useFundUsage } from '../hooks/useFundUsage';
import type { ProjectsView } from '../model/view-models';

interface FundUsageListProps {
  render?: (view: ProjectsView) => ReactNode;
}

/** HU-12 y HU-26: los seis proyectos, su descripción y lo que la fundación declara repartido. */
export function FundUsageList({ render }: FundUsageListProps) {
  const usage = useFundUsage();
  const { view } = usage;
  return (
    <AsyncView status={usage.status} hasData={!!view} onRetry={usage.reload}>
      {view &&
        (render ? (
          render(view)
        ) : (
          <section className="fund-usage" aria-label="Uso del dinero">
            <h2>¿En qué se usa tu donación?</h2>
            <ul className="fund-usage__list">
              {view.items.map((item) => (
                <li key={item.id} className="fund-usage__item">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  {item.amountLabel && <p className="fund-usage__amount">Repartido: {item.amountLabel}</p>}
                </li>
              ))}
            </ul>
            {view.unassignedLabel && (
              <p className="fund-usage__unassigned">Sin asignar todavía: {view.unassignedLabel}</p>
            )}
            {view.disclaimer && <small className="fund-usage__disclaimer">{view.disclaimer}</small>}
          </section>
        ))}
    </AsyncView>
  );
}
