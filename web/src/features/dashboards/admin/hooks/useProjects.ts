import { useCallback, useState } from 'react';
import { useAdminApis } from '../../DashboardsProvider';
import type { ProjectInputDto } from '../../shared/dto/project.dto';
import { useAsync } from '../../shared/state/use-async';
import { validateProjectInput } from '../model/donation-rules';

/** HU-23: crear, editar y desactivar proyectos. */
export function useProjects() {
  const { projects } = useAdminApis();
  const list = useAsync(() => projects.list(), [projects]);
  const [errors, setErrors] = useState<string[]>([]);
  const { reload } = list;

  const save = useCallback(
    async (input: ProjectInputDto): Promise<boolean> => {
      const found = validateProjectInput(input);
      if (found.length) {
        setErrors(found);
        return false;
      }
      try {
        await projects.save(input);
        setErrors([]);
        reload();
        return true;
      } catch (error) {
        setErrors([error instanceof Error ? error.message : 'No se pudo guardar el proyecto']);
        return false;
      }
    },
    [projects, reload],
  );

  const setActive = useCallback(
    async (projectId: string, active: boolean) => {
      try {
        await projects.setActive(projectId, active);
        setErrors([]);
        reload();
      } catch (error) {
        setErrors([error instanceof Error ? error.message : 'No se pudo actualizar el proyecto']);
      }
    },
    [projects, reload],
  );

  return { ...list, errors, save, setActive };
}

/** HU-25 y HU-26: repartido por proyecto y tipo, más lo que falta repartir y lo pendiente. */
export function useProjectSummaries() {
  const { projects } = useAdminApis();
  return useAsync(() => projects.summarizeAllocations(), [projects]);
}
