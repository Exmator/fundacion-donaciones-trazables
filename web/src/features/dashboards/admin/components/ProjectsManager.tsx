import { useState, type FormEvent, type ReactNode } from 'react';
import { DONATION_TYPES, type DonationTypeDto } from '../../shared/dto/donation.dto';
import type { ProjectDto, ProjectInputDto } from '../../shared/dto/project.dto';
import { DONATION_TYPE_LABEL } from '../../shared/labels';
import { AsyncView } from '../../shared/state/AsyncView';
import { useProjects } from '../hooks/useProjects';

const EMPTY_DRAFT: ProjectInputDto = { name: '', description: '', acceptedTypes: [] };

interface ProjectsManagerProps {
  render?: (vm: ReturnType<typeof useProjects>) => ReactNode;
}

/** HU-23: crear, editar y desactivar proyectos y elegir los tipos de donación que aceptan. */
export function ProjectsManager({ render }: ProjectsManagerProps) {
  const vm = useProjects();
  const [draft, setDraft] = useState<ProjectInputDto>(EMPTY_DRAFT);

  const edit = (p: ProjectDto) =>
    setDraft({ id: p.id, name: p.name, description: p.description, acceptedTypes: p.acceptedTypes });
  const toggleType = (type: DonationTypeDto) =>
    setDraft((prev) => ({
      ...prev,
      acceptedTypes: prev.acceptedTypes.includes(type)
        ? prev.acceptedTypes.filter((t) => t !== type)
        : [...prev.acceptedTypes, type],
    }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (await vm.save(draft)) setDraft(EMPTY_DRAFT);
  }

  return (
    <AsyncView status={vm.status} hasData={!!vm.data} onRetry={vm.reload}>
      {render ? (
        render(vm)
      ) : (
        <section className="projects-manager" aria-label="Proyectos">
          <h2>Proyectos</h2>
          <ul>
            {vm.data?.map((p) => (
              <li key={p.id}>
                <strong>{p.name}</strong> {!p.active && '(desactivado)'} — {p.description} —{' '}
                {p.acceptedTypes.map((t) => DONATION_TYPE_LABEL[t]).join(', ')}
                <button type="button" onClick={() => edit(p)}>Editar</button>
                {!p.isDefault && (
                  <button type="button" onClick={() => void vm.setActive(p.id, !p.active)}>
                    {p.active ? 'Desactivar' : 'Activar'}
                  </button>
                )}
              </li>
            ))}
          </ul>
          <form onSubmit={(e) => void handleSubmit(e)}>
            <h3>{draft.id ? 'Editar proyecto' : 'Nuevo proyecto'}</h3>
            <label>
              Nombre
              <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </label>
            <label>
              Descripción
              <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </label>
            <fieldset>
              <legend>Tipos de donación que acepta</legend>
              {DONATION_TYPES.map((type) => (
                <label key={type}>
                  <input type="checkbox" checked={draft.acceptedTypes.includes(type)} onChange={() => toggleType(type)} />
                  {DONATION_TYPE_LABEL[type]}
                </label>
              ))}
            </fieldset>
            {vm.errors.length > 0 && (
              <ul role="alert">{vm.errors.map((e) => <li key={e}>{e}</li>)}</ul>
            )}
            <button type="submit">{draft.id ? 'Guardar cambios' : 'Crear proyecto'}</button>
            {draft.id && <button type="button" onClick={() => setDraft(EMPTY_DRAFT)}>Cancelar</button>}
          </form>
        </section>
      )}
    </AsyncView>
  );
}
