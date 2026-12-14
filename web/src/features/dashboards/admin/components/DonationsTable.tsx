import { useRef, type ReactNode } from 'react';
import type { AdminDonationDto } from '../../shared/dto/donation.dto';
import { explorerTxUrl, formatCop, formatDateTime, formatXlm, shortenHash } from '../../shared/format/text';
import {
  CERTIFICATE_STATUS_LABEL,
  DONATION_STATUS_LABEL,
  DONATION_TYPE_LABEL,
  PERSON_TYPE_LABEL,
} from '../../shared/labels';
import { AsyncView } from '../../shared/state/AsyncView';
import { useDonations } from '../hooks/useDonations';
import { useProjects } from '../hooks/useProjects';
import { AllocationForm } from './AllocationForm';
import { DonationActions } from './DonationActions';
import { DonationFilters } from './DonationFilters';

type DonationsVm = ReturnType<typeof useDonations>;

interface DonationsTableProps {
  render?: (vm: DonationsVm) => ReactNode;
}

function amountLabel(d: AdminDonationDto): string {
  if (d.amountXlm) return d.valueCop ? `${formatXlm(d.amountXlm)} (${formatCop(d.valueCop)})` : formatXlm(d.amountXlm);
  if (d.valueCop) return formatCop(d.valueCop);
  return d.quantity ? `${d.quantity} u.` : '—';
}

/**
 * HU-17: todas las donaciones con datos completos, filtros, reparto a proyectos y acciones.
 * Cada donación es una columna; los campos quedan fijos a la izquierda.
 */
export function DonationsTable({ render }: DonationsTableProps) {
  const vm = useDonations();
  const projects = useProjects();
  const projectList = projects.data ?? [];
  const scroller = useRef<HTMLDivElement>(null);
  const donations = vm.data ?? [];

  /** Avanza o retrocede una donación. */
  const move = (direction: 1 | -1) => {
    const column = scroller.current?.querySelector('tbody td');
    scroller.current?.scrollBy({ left: direction * (column?.clientWidth ?? 260), behavior: 'smooth' });
  };

  // Una fila por campo; se repite en cada columna de donación.
  const rows: [label: string, cell: (d: AdminDonationDto) => ReactNode][] = [
    ['Nombre', (d) => <strong>{d.donor.name}</strong>],
    ['Documento', (d) => d.donor.documentId],
    ['Persona', (d) => PERSON_TYPE_LABEL[d.donor.personType]],
    ['Fecha', (d) => formatDateTime(d.createdAt)],
    ['Cuánto', (d) => amountLabel(d)],
    ['Qué', (d) => d.description],
    ['Tipo', (d) => DONATION_TYPE_LABEL[d.type]],
    ['Programa', (d) => d.programName],
    ['Estado', (d) => DONATION_STATUS_LABEL[d.status]],
    ['Certificado', (d) => CERTIFICATE_STATUS_LABEL[d.certificateStatus]],
    [
      'Hash',
      (d) =>
        d.txHash ? (
          <a href={explorerTxUrl(d.txHash)} target="_blank" rel="noopener noreferrer" title={d.txHash}>
            <code>{shortenHash(d.txHash)}</code>
          </a>
        ) : (
          '—'
        ),
    ],
    [
      'Reparto',
      (d) => (
        <>
          {d.allocations.length === 0 && <span>Sin repartos</span>}
          <ul className="allocations">
            {d.allocations.map((a) => (
              <li key={`${a.projectId}-${a.allocatedAt}`}>
                {a.projectName}: {formatXlm(a.amountXlm)}
              </li>
            ))}
          </ul>
          <AllocationForm
            donation={d}
            projects={projectList}
            disabled={vm.busyId === d.id}
            onAllocate={(allocation) => vm.allocate(d.id, allocation)}
          />
        </>
      ),
    ],
    [
      'Acciones',
      (d) => (
        <DonationActions
          donation={d}
          busy={vm.busyId === d.id}
          onMarkReceived={() => void vm.markReceived(d.id)}
          onUnconfirm={() => void vm.unconfirm(d.id)}
          onReject={() => void vm.reject(d.id)}
          onResendCertificate={() => void vm.resendCertificate(d.id)}
        />
      ),
    ],
  ];

  return (
    <AsyncView status={vm.status} hasData={!!vm.data} onRetry={vm.reload}>
      {render ? (
        render(vm)
      ) : (
        <section className="donations-table" aria-label="Donaciones">
          <h2>Donaciones</h2>
          <DonationFilters value={vm.query} projects={projectList} onChange={vm.setQuery} />
          {vm.actionError && <p role="alert">{vm.actionError}</p>}
          {donations.length > 0 && (
            <>
              <div className="donations-table__nav">
                <button type="button" className="secondary" onClick={() => move(-1)} aria-label="Donación anterior">◀</button>
                <button type="button" className="secondary" onClick={() => move(1)} aria-label="Donación siguiente">▶</button>
                <span>
                  {donations.length} {donations.length === 1 ? 'donación' : 'donaciones'} · desliza para ver las demás
                </span>
              </div>
              <div className="donations-table__scroll" ref={scroller} tabIndex={0}>
                <table>
                  <tbody>
                    {rows.map(([label, cell]) => (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        {donations.map((d) => (
                          <td key={d.id}>{cell(d)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {vm.data?.length === 0 && <p>No hay donaciones con esos filtros.</p>}
        </section>
      )}
    </AsyncView>
  );
}
