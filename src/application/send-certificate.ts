import type { Certificate } from '../domain/certificate';
import { certificateMessage } from '../domain/certificate-message';
import { ConflictError, NotFoundError } from '../domain/errors';
import type { CertificateDeliveryRepository, Clock, DonationRepository, Mailer } from './ports';

/** HU-08: envía el PDF al correo del donante y registra si llegó a salir. */
export class SendCertificate {
  private readonly inFlight = new Map<string, Promise<Certificate>>();

  constructor(
    private readonly donations: DonationRepository,
    private readonly certificates: CertificateDeliveryRepository,
    private readonly mailer: Mailer,
    private readonly clock: Clock,
  ) {}

  /** Si la confirmación y el vigilante coinciden, comparten el mismo envío. */
  /** `resend`: el administrador pide enviarlo de nuevo aunque ya figure como enviado. */
  execute(donationId: string, { resend = false } = {}): Promise<Certificate> {
    let pending = this.inFlight.get(donationId);
    if (!pending) {
      pending = this.send(donationId, resend).finally(() => this.inFlight.delete(donationId));
      this.inFlight.set(donationId, pending);
    }
    return pending;
  }

  private async send(donationId: string, resend: boolean): Promise<Certificate> {
    const donation = await this.donations.findById(donationId);
    if (!donation) throw new NotFoundError('Donación no encontrada');
    const certificate = await this.certificates.findByDonationId(donationId);
    const pdf = await this.certificates.findPdf(donationId);
    if (!certificate || !pdf) throw new ConflictError('El certificado todavía no se ha generado');
    if (certificate.status === 'ENVIADO' && !resend) return certificate;

    const result = await this.mailer
      .send(certificateMessage(donation, certificate.number, pdf))
      .catch((error: unknown) => ({ ok: false, detail: error instanceof Error ? error.message : String(error) }));
    await this.certificates.saveDelivery(donationId, result, this.clock.now().toISOString());
    return { number: certificate.number, status: result.ok ? 'ENVIADO' : 'FALLIDO' };
  }
}
