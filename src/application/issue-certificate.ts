import { explorerTxUrl } from '../../web/src/features/dashboards/shared/format/text';
import {
  buildCertificate,
  certificateNumber,
  type Certificate,
  type FoundationSettings,
  type Valuation,
} from '../domain/certificate';
import { NotFoundError } from '../domain/errors';
import { PROGRAMS } from '../domain/program';
import type {
  CertificateRenderer,
  CertificateRepository,
  Clock,
  DonationRepository,
  ExchangeRateProvider,
} from './ports';

/** HU-07: genera el PDF de una donación recibida, sin intervención de la fundación. */
export class IssueCertificate {
  constructor(
    private readonly donations: DonationRepository,
    private readonly certificates: CertificateRepository,
    private readonly rates: ExchangeRateProvider,
    private readonly renderer: CertificateRenderer,
    private readonly foundation: FoundationSettings,
    private readonly clock: Clock,
  ) {}

  async execute(donationId: string): Promise<Certificate> {
    const donation = await this.donations.findById(donationId);
    if (!donation) throw new NotFoundError('Donación no encontrada');
    const { status, txHash, receivedAt } = donation;
    if (status !== 'RECIBIDA' || !txHash || !receivedAt) {
      throw new Error('Solo las donaciones recibidas tienen certificado');
    }

    const existing = await this.certificates.findByDonationId(donationId);
    if (existing && existing.status !== 'NO_GENERADO') return existing;

    const issuedAt = this.clock.now();
    const { sequence } = await this.certificates.reserve(donationId);
    const number = certificateNumber(sequence, issuedAt);
    const content = buildCertificate({
      number,
      donation: { ...donation, txHash, receivedAt },
      program: PROGRAMS.find((p) => p.code === donation.programCode)!,
      valuation: await this.valuate(donationId, donation.amountXlm),
      foundation: this.foundation,
      explorerUrl: explorerTxUrl(txHash),
      issuedAt,
    });
    const pdf = await this.renderer.render(content);
    await this.certificates.saveGenerated(donationId, number, pdf, issuedAt.toISOString());
    return { number, status: 'GENERADO' };
  }

  private async valuate(donationId: string, amountXlm: string): Promise<Valuation> {
    const saved = await this.donations.findValuation(donationId);
    if (saved) return saved;
    const { rate, isFallback } = await this.rates.getXlmCop();
    const valuation = { copRate: rate, valueCop: Math.round(Number(amountXlm) * rate), isFallback };
    await this.donations.saveValuation(donationId, valuation);
    return valuation;
  }
}
