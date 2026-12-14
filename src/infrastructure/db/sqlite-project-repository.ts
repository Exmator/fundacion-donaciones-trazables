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

  async update({ id, name, description, acceptedTypes, active }: ProjectDto): Promise<void> {
    this.db
      .prepare('UPDATE projects SET name = ?, description = ?, accepted_types = ?, active = ? WHERE id = ?')
      .run(name, description, acceptedTypes.join(','), active ? 1 : 0, id);
  }
}
