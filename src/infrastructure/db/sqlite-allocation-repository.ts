import type { DatabaseSync } from 'node:sqlite';
import type { AllocationRepository, NewAllocation } from '../../application/ports';
import { xlmToStroops } from '../../domain/xlm';

export class SqliteAllocationRepository implements AllocationRepository {
  constructor(private readonly db: DatabaseSync) {}

  /**
   * Vuelve a comprobar el saldo dentro de la transacción y sin ningún await en medio:
   * dos peticiones simultáneas no pueden repartir más de lo donado.
   */
  async addIfAvailable(allocation: NewAllocation): Promise<boolean> {
    const { donationId, projectId, amountXlm, allocatedBy, allocatedAt } = allocation;
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const donation = this.db
        .prepare(`SELECT amount_xlm FROM donations WHERE id = ? AND status = 'RECIBIDA'`)
        .get(donationId) as { amount_xlm: string } | undefined;
      const previous = this.db
        .prepare('SELECT amount_xlm FROM allocations WHERE donation_id = ?')
        .all(donationId) as { amount_xlm: string }[];
      const used = previous.reduce((sum, row) => sum + xlmToStroops(row.amount_xlm), 0n);
      // El proyecto pudo desactivarse después de validar: se revisa aquí otra vez.
      const project = this.db.prepare('SELECT 1 FROM projects WHERE id = ? AND active = 1').get(projectId);
      const fits = !!project && !!donation && used + xlmToStroops(amountXlm) <= xlmToStroops(donation.amount_xlm);
      if (fits) {
        this.db
          .prepare(
            `INSERT INTO allocations (donation_id, project_id, amount_xlm, allocated_by, allocated_at)
             VALUES (?, ?, ?, ?, ?)`,
          )
          .run(donationId, projectId, amountXlm, allocatedBy, allocatedAt);
      }
      this.db.exec('COMMIT');
      return fits;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
}
