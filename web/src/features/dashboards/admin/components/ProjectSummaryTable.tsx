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

/** HU-25: lo repartido a cada proyecto (por tipo), lo recibido sin asignar y lo pendiente. */
export function ProjectSummaryTable({ render }: ProjectSummaryTableProps) {
  const vm = useProjectSummaries();
  const summary = vm.data;
  return (
    <AsyncView status={vm.status} hasData={!!summary} onRetry={vm.reload}>
      {render ? (
        render(vm)
      ) : (
        summary && (
          <section className="project-summary" aria-label="Totales por proyecto">
            <h2>Totales por proyecto</h2>
            {summary.projects.map((p) => (
              <article key={p.projectId} className="project-summary__item">
                <h3>{p.projectName}</h3>
                <p>Repartido: {bucketLabel(p.total)}</p>
                <ul>
                  {p.byType.map((t) => (
                    <li key={t.type}>
                      {DONATION_TYPE_LABEL[t.type]}: {bucketLabel(t.total)}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
            <article className="project-summary__unassigned">
              <h3>Sin asignar</h3>
              <p>{bucketLabel(summary.unassigned)}</p>
              <small>Recibidas que aún no se reparten a un proyecto.</small>
            </article>
            <article className="project-summary__pending">
              <h3>Pendientes</h3>
              <p>{bucketLabel(summary.pending)}</p>
              <small>Todavía no recibidas: no se pueden repartir.</small>
            </article>
          </section>
        )
      )}
    </AsyncView>
  );
}
