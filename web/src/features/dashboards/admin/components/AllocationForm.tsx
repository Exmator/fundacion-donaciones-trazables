import { useState, type FormEvent } from 'react';
import type { AdminDonationDto, AllocationInputDto } from '../../shared/dto/donation.dto';
import type { ProjectDto } from '../../shared/dto/project.dto';
import { formatXlm } from '../../shared/format/text';
import { canAllocate, unassignedXlm } from '../model/allocations';
import { assignableProjects, validateAllocation } from '../model/donation-rules';

interface AllocationFormProps {
  donation: AdminDonationDto;
  projects: ProjectDto[];
  disabled?: boolean;
  /** Debe devolver true si el reparto se guardó. */
  onAllocate: (allocation: AllocationInputDto) => Promise<boolean>;
}

/** HU-24: reparte parte de una donación recibida a un proyecto; el resto queda "Sin asignar". */
export function AllocationForm({ donation, projects, disabled, onAllocate }: AllocationFormProps) {
  const [projectId, setProjectId] = useState('');
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  if (!canAllocate(donation)) return null;
  const available = unassignedXlm(donation);
  const options = assignableProjects(donation, projects);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const project = options.find((p) => p.id === projectId);
    if (!project) {
      setErrors(['Elige un proyecto']);
      return;
    }
    const found = validateAllocation(donation, project, amount);
    setErrors(found);
    if (found.length > 0) return;
    if (await onAllocate({ projectId, amountXlm: amount.trim() })) {
      setProjectId('');
      setAmount('');
    }
  }

  return (
    <form className="allocation-form" onSubmit={(e) => void handleSubmit(e)}>
      <p className="allocation-form__available">Sin asignar: {formatXlm(available)}</p>
      <select aria-label="Proyecto de destino" value={projectId} disabled={disabled} onChange={(e) => setProjectId(e.target.value)}>
        <option value="">Elige un proyecto</option>
        {options.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>
      <input
        aria-label="Monto en XLM"
        inputMode="decimal"
        placeholder="Monto en XLM"
        value={amount}
        disabled={disabled}
        onChange={(e) => setAmount(e.target.value)}
      />
      <button type="button" disabled={disabled} onClick={() => setAmount(available)}>Todo</button>
      <button type="submit" disabled={disabled}>Repartir</button>
      {errors.length > 0 && (
        <ul role="alert">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
      )}
    </form>
  );
}
