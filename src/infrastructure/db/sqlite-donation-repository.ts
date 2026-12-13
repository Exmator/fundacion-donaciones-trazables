import type { DatabaseSync } from 'node:sqlite';
import type { DonationRepository } from '../../application/ports';
import type { Valuation } from '../../domain/certificate';
import type { Donation, DonationStatus, PersonType } from '../../domain/donation';

type Row = Record<string, string | null>;

function toDonation(row: Row): Donation {
  return {
    id: row.id!,
    programCode: row.program_code!,
    memoCode: row.memo_code!,
    type: 'DINERO',
    description: row.description!,
    amountXlm: row.amount_xlm!,
    donor: {
      name: row.donor_name!,
      documentId: row.donor_document_id!,
      personType: row.donor_person_type as PersonType,
      email: row.donor_email!,
    },
    status: row.status as DonationStatus,
    txHash: row.tx_hash,
    createdAt: row.created_at!,
    receivedAt: row.received_at,
  };
}

export class SqliteDonationRepository implements DonationRepository {
  constructor(private readonly db: DatabaseSync) {}

  async insert(donation: Donation): Promise<void> {
    const { donor } = donation;
    this.db
      .prepare(
        `INSERT INTO donations (id, program_code, type, description, amount_xlm, donor_name,
           donor_document_id, donor_person_type, donor_email, status, tx_hash, created_at, received_at, memo_code)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        donation.id,
        donation.programCode,
        donation.type,
        donation.description,
        donation.amountXlm,
        donor.name,
        donor.documentId,
        donor.personType,
        donor.email,
        donation.status,
        donation.txHash,
        donation.createdAt,
        donation.receivedAt,
        donation.memoCode,
      );
  }

  async findById(id: string): Promise<Donation | null> {
    const row = this.db.prepare('SELECT * FROM donations WHERE id = ?').get(id) as Row | undefined;
    return row ? toDonation(row) : null;
  }

  async findByMemoCode(memoCode: string): Promise<Donation | null> {
    const row = this.db.prepare('SELECT * FROM donations WHERE memo_code = ?').get(memoCode) as Row | undefined;
    return row ? toDonation(row) : null;
  }

  async markReceived(id: string, txHash: string, receivedAt: string): Promise<boolean> {
    // La condición y OR IGNORE (tx_hash único) evitan confirmar dos veces, incluso en paralelo.
    const result = this.db
      .prepare(
        `UPDATE OR IGNORE donations SET status = 'RECIBIDA', tx_hash = ?, received_at = ?
         WHERE id = ? AND status <> 'RECIBIDA'`,
      )
      .run(txHash, receivedAt, id);
    return Number(result.changes) === 1;
  }

  async markRejected(id: string): Promise<void> {
    this.db.prepare(`UPDATE donations SET status = 'RECHAZADA' WHERE id = ? AND status = 'PENDIENTE'`).run(id);
  }

  async saveValuation(id: string, { valueCop, copRate, isFallback }: Valuation): Promise<void> {
    this.db
      .prepare('UPDATE donations SET value_cop = ?, cop_rate = ?, rate_is_fallback = ? WHERE id = ? AND cop_rate IS NULL')
      .run(valueCop, copRate, isFallback ? 1 : 0, id);
  }

  async findValuation(id: string): Promise<Valuation | null> {
    const row = this.db
      .prepare('SELECT value_cop, cop_rate, rate_is_fallback FROM donations WHERE id = ? AND cop_rate IS NOT NULL')
      .get(id) as { value_cop: number; cop_rate: number; rate_is_fallback: number } | undefined;
    return row ? { valueCop: row.value_cop, copRate: row.cop_rate, isFallback: row.rate_is_fallback === 1 } : null;
  }
}
