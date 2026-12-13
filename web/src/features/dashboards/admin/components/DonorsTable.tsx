import { useState, type ReactNode } from 'react';
import { formatCop, formatDateTime, formatXlm } from '../../shared/format/text';
import { DONATION_STATUS_LABEL, DONATION_TYPE_LABEL, PERSON_TYPE_LABEL } from '../../shared/labels';
import { AsyncView } from '../../shared/state/AsyncView';
import { useDonorDetail, useDonors } from '../hooks/useDonors';

interface DonorsTableProps {
  render?: (vm: { donors: ReturnType<typeof useDonors>; detail: ReturnType<typeof useDonorDetail>; select: (id: string | null) => void }) => ReactNode;
}

/** HU-20: donantes agrupados por cédula o NIT; al abrir uno se ven sus donaciones. */
export function DonorsTable({ render }: DonorsTableProps) {
  const donors = useDonors();
  const [selected, setSelected] = useState<string | null>(null);
  const detail = useDonorDetail(selected);

  return (
    <AsyncView status={donors.status} hasData={!!donors.data} onRetry={donors.reload}>
      {render ? (
        render({ donors, detail, select: setSelected })
      ) : (
        <section className="donors-table" aria-label="Donantes">
          <h2>Donantes</h2>
          <table>
            <thead>
              <tr><th>Nombre</th><th>Documento</th><th>Persona</th><th>Total recibido</th><th>Donaciones</th><th /></tr>
            </thead>
            <tbody>
              {donors.data?.map((d) => (
                <tr key={d.documentId}>
                  <td>{d.name}</td>
                  <td>{d.documentId}</td>
                  <td>{PERSON_TYPE_LABEL[d.personType]}</td>
                  <td>
                    {formatCop(d.receivedValueCop)}
                    {d.receivedXlm !== '0' && ` · ${formatXlm(d.receivedXlm)}`}
                  </td>
                  <td>{d.donationsCount}</td>
                  <td>
                    <button type="button" onClick={() => setSelected(selected === d.documentId ? null : d.documentId)}>
                      {selected === d.documentId ? 'Cerrar' : 'Ver donaciones'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {selected && detail.data && (
            <aside className="donor-detail" aria-label={`Donaciones de ${detail.data.name}`}>
              <h3>{detail.data.name}</h3>
              <ul>
                {detail.data.donations.map((d) => (
                  <li key={d.id}>
                    {formatDateTime(d.createdAt)} · {DONATION_TYPE_LABEL[d.type]} · {d.description} ·{' '}
                    {d.amountXlm ? formatXlm(d.amountXlm) : d.valueCop ? formatCop(d.valueCop) : '—'} ·{' '}
                    {DONATION_STATUS_LABEL[d.status]}
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </section>
      )}
    </AsyncView>
  );
}
