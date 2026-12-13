import type { ReactNode } from 'react';
import type { FundUsageItemDto } from '../../shared/dto/public.dto';
import { AsyncView } from '../../shared/state/AsyncView';
import { useFundUsage } from '../hooks/useFundUsage';

interface FundUsageListProps {
  render?: (items: FundUsageItemDto[]) => ReactNode;
}

export function FundUsageList({ render }: FundUsageListProps) {
  const usage = useFundUsage();
  const items = usage.data;
  return (
    <AsyncView status={usage.status} hasData={!!items} onRetry={usage.reload}>
      {items &&
        (render ? (
          render(items)
        ) : (
          <section className="fund-usage" aria-label="Uso del dinero">
            <h2>¿En qué se usa tu donación?</h2>
            <ul className="fund-usage__list">
              {items.map((item) => (
                <li key={item.id} className="fund-usage__item">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </AsyncView>
  );
}
