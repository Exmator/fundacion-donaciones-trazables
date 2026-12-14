import {
  CERTIFICATE_STATUSES,
  DONATION_STATUSES,
  DONATION_TYPES,
  type DonationQueryDto,
} from '../../shared/dto/donation.dto';
import type { ProjectDto } from '../../shared/dto/project.dto';
import { CERTIFICATE_STATUS_LABEL, DONATION_STATUS_LABEL, DONATION_TYPE_LABEL } from '../../shared/labels';

interface DonationFiltersProps {
  value: DonationQueryDto;
  projects: ProjectDto[];
  onChange: (next: DonationQueryDto) => void;
}

/** Filtros por estado (HU-22), tipo, certificado (HU-21), proyecto (HU-25) y saldo sin asignar. */
export function DonationFilters({ value, projects, onChange }: DonationFiltersProps) {
  const set = <K extends keyof DonationQueryDto>(key: K, raw: string) =>
    onChange({ ...value, [key]: raw === '' ? undefined : raw });

  return (
    <fieldset className="donation-filters">
      <legend>Filtrar donaciones</legend>
      <label>
        Estado
        <select value={value.status ?? ''} onChange={(e) => set('status', e.target.value)}>
          <option value="">Todos</option>
          {DONATION_STATUSES.map((s) => (
            <option key={s} value={s}>{DONATION_STATUS_LABEL[s]}</option>
          ))}
        </select>
      </label>
      <label>
        Tipo
        <select value={value.type ?? ''} onChange={(e) => set('type', e.target.value)}>
          <option value="">Todos</option>
          {DONATION_TYPES.map((t) => (
            <option key={t} value={t}>{DONATION_TYPE_LABEL[t]}</option>
          ))}
        </select>
      </label>
      <label>
        Certificado
        <select value={value.certificateStatus ?? ''} onChange={(e) => set('certificateStatus', e.target.value)}>
          <option value="">Todos</option>
          {CERTIFICATE_STATUSES.map((s) => (
            <option key={s} value={s}>{CERTIFICATE_STATUS_LABEL[s]}</option>
          ))}
        </select>
      </label>
      <label>
        Proyecto (con repartos)
        <select value={value.projectId ?? ''} onChange={(e) => set('projectId', e.target.value)}>
          <option value="">Todos</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={value.unassigned === true}
          onChange={(e) => onChange({ ...value, unassigned: e.target.checked || undefined })}
        />
        Solo con saldo sin asignar
      </label>
    </fieldset>
  );
}
