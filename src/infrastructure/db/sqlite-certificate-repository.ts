import type { DatabaseSync } from 'node:sqlite';
import type { CertificateRepository } from '../../application/ports';
import type { Certificate, CertificateStatus } from '../../domain/certificate';

export class SqliteCertificateRepository implements CertificateRepository {
  constructor(private readonly db: DatabaseSync) {}

  async findByDonationId(donationId: string): Promise<Certificate | null> {
    const row = this.db
      .prepare('SELECT number, status FROM certificates WHERE donation_id = ?')
      .get(donationId) as { number: string | null; status: CertificateStatus } | undefined;
    return row ? { number: row.number ?? '', status: row.status } : null;
  }

  async reserve(donationId: string): Promise<{ sequence: number; status: CertificateStatus }> {
    this.db.prepare('INSERT OR IGNORE INTO certificates (donation_id) VALUES (?)').run(donationId);
    return this.db
      .prepare('SELECT sequence, status FROM certificates WHERE donation_id = ?')
      .get(donationId) as { sequence: number; status: CertificateStatus };
  }

  async saveGenerated(donationId: string, number: string, pdf: Uint8Array, issuedAt: string): Promise<void> {
    this.db
      .prepare(
        `UPDATE certificates SET number = ?, pdf = ?, issued_at = ?, status = 'GENERADO'
         WHERE donation_id = ? AND status = 'NO_GENERADO'`,
      )
      .run(number, pdf, issuedAt, donationId);
  }

  async listPendingDonationIds(): Promise<string[]> {
    const rows = this.db
      .prepare(
        `SELECT d.id FROM donations d LEFT JOIN certificates c ON c.donation_id = d.id
         WHERE d.status = 'RECIBIDA' AND (c.status IS NULL OR c.status = 'NO_GENERADO')`,
      )
      .all() as { id: string }[];
    return rows.map((row) => row.id);
  }
}
