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
import { assignableProjects, canMarkReceived, canResendCertificate } from '../model/donation-rules';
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

/** HU-17: todas las donaciones con datos completos, filtros y acciones por fila. */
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
                <th>Tipo</th><th>Persona</th><th>Hash</th><th>Proyecto</th>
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
                  <td>
                    <select
                      aria-label={`Proyecto de la donación ${d.id}`}
                      value={d.projectId}
                      disabled={vm.busyId === d.id}
                      onChange={(e) => void vm.assignProject(d.id, e.target.value)}
                    >
                      {!assignableProjects(d, projectList).some((p) => p.id === d.projectId) && (
                        <option value={d.projectId}>{d.projectName}</option>
                      )}
                      {assignableProjects(d, projectList).map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </td>
                  <td>{DONATION_STATUS_LABEL[d.status]}</td>
                  <td>{CERTIFICATE_STATUS_LABEL[d.certificateStatus]}</td>
                  <td>
                    {canMarkReceived(d) && (
                      <button type="button" disabled={vm.busyId === d.id} onClick={() => void vm.markReceived(d.id)}>
                        Marcar recibida
                      </button>
                    )}
                    {canResendCertificate(d) && (
                      <button type="button" disabled={vm.busyId === d.id} onClick={() => void vm.resendCertificate(d.id)}>
                        Reenviar certificado
                      </button>
                    )}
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
