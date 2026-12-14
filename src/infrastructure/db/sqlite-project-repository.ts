import type { DatabaseSync } from 'node:sqlite';
import type { ProjectRepository } from '../../application/ports';
import type { ProjectDto } from '../../domain/admin-rules';

export class SqliteProjectRepository implements ProjectRepository {
  constructor(private readonly db: DatabaseSync) {}

  async insert({ id, programId, name, description, acceptedTypes, active }: ProjectDto): Promise<void> {
    this.db
      .prepare(
        `INSERT INTO projects (id, program_id, name, description, accepted_types, active)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(id, programId, name, description, acceptedTypes.join(','), active ? 1 : 0);
  }

  /** Una sola sentencia: un reparto simultáneo no puede colarse entre la revisión y el cambio. */
  async deactivateIfUnused(id: string): Promise<boolean> {
    const result = this.db
      .prepare(
        `UPDATE projects SET active = 0
         WHERE id = ? AND NOT EXISTS (SELECT 1 FROM allocations WHERE project_id = projects.id)`,
      )
      .run(id);
    return Number(result.changes) === 1;
  }

  async update({ id, name, description, acceptedTypes, active }: ProjectDto): Promise<void> {
    this.db
      .prepare('UPDATE projects SET name = ?, description = ?, accepted_types = ?, active = ? WHERE id = ?')
      .run(name, description, acceptedTypes.join(','), active ? 1 : 0, id);
  }
}
