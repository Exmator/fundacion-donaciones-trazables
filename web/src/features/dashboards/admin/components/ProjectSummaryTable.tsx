import type { ReactNode } from 'react';
import type { AmountBucketDto } from '../../shared/dto/project.dto';
import { formatCop, formatXlm } from '../../shared/format/text';
import { DONATION_TYPE_LABEL } from '../../shared/labels';
import { AsyncView } from '../../shared/state/AsyncView';
import { useProjectSummaries } from '../hooks/useProjects';

interface ProjectSummaryTableProps {
  render?: (vm: ReturnType<typeof useProjectSummaries>) => ReactNode;
}

function bucketLabel(b: AmountBucketDto): string {
  const parts = [`${b.count} don.`];
  if (b.valueCop > 0) parts.push(formatCop(b.valueCop));
  if (b.amountXlm !== '0') parts.push(formatXlm(b.amountXlm));
  return parts.join(' · ');
}

/** HU-25: totales por proyecto y por tipo, distinguiendo pendientes de recibidas. */
export function ProjectSummaryTable({ render }: ProjectSummaryTableProps) {
  const vm = useProjectSummaries();
  return (
    <AsyncView status={vm.status} hasData={!!vm.data} onRetry={vm.reload}>
      {render ? (
        render(vm)
      ) : (
        <section className="project-summary" aria-label="Totales por proyecto">
          <h2>Totales por proyecto</h2>
          {vm.data?.map((p) => (
            <article key={p.projectId} className="project-summary__item">
              <h3>{p.projectName}</h3>
              <p>Recibidas: {bucketLabel(p.received)}</p>
              <p>Pendientes: {bucketLabel(p.pending)}</p>
              <ul>
                {p.byType.map((t) => (
                  <li key={t.type}>
                    {DONATION_TYPE_LABEL[t.type]} — recibidas: {bucketLabel(t.received)}; pendientes: {bucketLabel(t.pending)}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      )}
    </AsyncView>
  );
}
