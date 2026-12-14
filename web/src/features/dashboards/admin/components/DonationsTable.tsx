import type { ReactNode } from 'react';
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

/** HU-17: todas las donaciones con datos completos, filtros, reparto a proyectos y acciones por fila. */
export function DonationsTable({ render }: DonationsTableProps) {
  const vm = useDonations();
  const projects = useProjects();
  const projectList = projects.data ?? [];

  return (
    <AsyncView status={vm.status} hasData={!!vm.data} onRetry={vm.reload}>
      {render ? (
        render(vm)
      ) : (
        <section className="donations-table" aria-label="Donaciones">
          <h2>Donaciones</h2>
          <DonationFilters value={vm.query} projects={projectList} onChange={vm.setQuery} />
          {vm.actionError && <p role="alert">{vm.actionError}</p>}
          <table>
            <thead>
              <tr>
                <th>Fecha</th><th>Cuánto</th><th>Qué</th><th>Nombre</th><th>Documento</th>
                <th>Tipo</th><th>Persona</th><th>Hash</th><th>Programa</th><th>Reparto</th>
                <th>Estado</th><th>Certificado</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {vm.data?.map((d) => (
                <tr key={d.id}>
                  <td>{formatDateTime(d.createdAt)}</td>
                  <td>{amountLabel(d)}</td>
                  <td>{d.description}</td>
                  <td>{d.donor.name}</td>
                  <td>{d.donor.documentId}</td>
                  <td>{DONATION_TYPE_LABEL[d.type]}</td>
                  <td>{PERSON_TYPE_LABEL[d.donor.personType]}</td>
                  <td>
                    {d.txHash ? (
                      <a href={explorerTxUrl(d.txHash)} target="_blank" rel="noopener noreferrer" title={d.txHash}>
                        <code>{shortenHash(d.txHash)}</code>
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>{d.programName}</td>
                  <td>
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
                  </td>
                  <td>{DONATION_STATUS_LABEL[d.status]}</td>
                  <td>{CERTIFICATE_STATUS_LABEL[d.certificateStatus]}</td>
                  <td>
                    <DonationActions
                      donation={d}
                      busy={vm.busyId === d.id}
                      onMarkReceived={() => void vm.markReceived(d.id)}
                      onUnconfirm={() => void vm.unconfirm(d.id)}
                      onReject={() => void vm.reject(d.id)}
                      onResendCertificate={() => void vm.resendCertificate(d.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {vm.data?.length === 0 && <p>No hay donaciones con esos filtros.</p>}
        </section>
      )}
    </AsyncView>
  );
}
