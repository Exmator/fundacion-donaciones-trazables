import type { DatabaseSync } from 'node:sqlite';
import type { CertificateDeliveryRepository, CertificateRepository } from '../../application/ports';
import type { Certificate, CertificateStatus } from '../../domain/certificate';

export class SqliteCertificateRepository implements CertificateRepository, CertificateDeliveryRepository {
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

  async findPdf(donationId: string): Promise<Uint8Array | null> {
    const row = this.db.prepare('SELECT pdf FROM certificates WHERE donation_id = ?').get(donationId) as
      | { pdf: Uint8Array | null }
      | undefined;
    return row?.pdf ?? null;
  }

  async saveDelivery(donationId: string, result: { ok: boolean; detail?: string }, at: string): Promise<void> {
    this.db
      .prepare(
        `UPDATE certificates SET status = ?, attempts = attempts + 1, sent_at = ?, send_error = ?
         WHERE donation_id = ?`,
      )
      .run(result.ok ? 'ENVIADO' : 'FALLIDO', result.ok ? at : null, result.ok ? null : (result.detail ?? ''), donationId);
  }

  async listUnsentDonationIds(maxAttempts: number): Promise<string[]> {
    const rows = this.db
      .prepare(`SELECT donation_id FROM certificates WHERE status IN ('GENERADO', 'FALLIDO') AND attempts < ?`)
      .all(maxAttempts) as { donation_id: string }[];
    return rows.map((row) => row.donation_id);
  }
}
