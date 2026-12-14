import type { DatabaseSync } from 'node:sqlite';
import type { AdminReadModel } from '../../application/ports';
import type { AdminDonationDto, AllocationDto, ProjectDto } from '../../domain/admin-rules';
import { PROGRAMS } from '../../domain/program';

type Row = Record<string, string | number | null>;

/** Consultas del tablero privado: arma los datos con la forma que esperan las pantallas. */
export class SqliteAdminReadModel implements AdminReadModel {
  constructor(private readonly db: DatabaseSync) {}

  async listProjects(): Promise<ProjectDto[]> {
    const rows = this.db.prepare('SELECT * FROM projects ORDER BY rowid').all() as Row[];
    return rows.map((row) => ({
      id: String(row.id),
      programId: String(row.program_id),
      name: String(row.name),
      description: String(row.description),
      acceptedTypes: String(row.accepted_types).split(',') as ProjectDto['acceptedTypes'],
      active: row.active === 1,
    }));
  }

  async listDonations(): Promise<AdminDonationDto[]> {
    const allocations = this.allocationsByDonation();
    const rows = this.db
      .prepare(
        `SELECT d.*, c.status AS certificate_status FROM donations d
         LEFT JOIN certificates c ON c.donation_id = d.id ORDER BY d.created_at DESC`,
      )
      .all() as Row[];
    return rows.map((row) => ({
      id: String(row.id),
      type: 'DINERO',
      description: String(row.description),
      quantity: null,
      amountXlm: String(row.amount_xlm),
      valueCop: row.value_cop as number | null,
      donor: {
        documentId: String(row.donor_document_id),
        name: String(row.donor_name),
        personType: row.donor_person_type as AdminDonationDto['donor']['personType'],
      },
      txHash: row.tx_hash as string | null,
      programId: String(row.program_code),
      programName: PROGRAMS.find((p) => p.code === row.program_code)?.name ?? String(row.program_code),
      allocations: allocations.get(String(row.id)) ?? [],
      status: row.status as AdminDonationDto['status'],
      certificateStatus: (row.certificate_status ?? 'NO_GENERADO') as AdminDonationDto['certificateStatus'],
      createdAt: String(row.created_at),
      receivedAt: row.received_at as string | null,
    }));
  }

  private allocationsByDonation(): Map<string, AllocationDto[]> {
    const rows = this.db
      .prepare(
        `SELECT a.*, p.name AS project_name FROM allocations a
         JOIN projects p ON p.id = a.project_id ORDER BY a.id`,
      )
      .all() as Row[];
    const grouped = new Map<string, AllocationDto[]>();
    for (const row of rows) {
      const list = grouped.get(String(row.donation_id)) ?? [];
      list.push({
        projectId: String(row.project_id),
        projectName: String(row.project_name),
        amountXlm: String(row.amount_xlm),
        allocatedBy: String(row.allocated_by),
        allocatedAt: String(row.allocated_at),
      });
      grouped.set(String(row.donation_id), list);
    }
    return grouped;
  }
}
