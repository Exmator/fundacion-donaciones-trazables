import type { FastifyInstance } from 'fastify';
import type { ConfirmMoneyDonation } from '../application/confirm-money-donation';
import type {
  CertificateDeliveryRepository,
  CertificateRepository,
  DonationRepository,
} from '../application/ports';
import type { RegisterDonation } from '../application/register-donation';
import type { RejectDonation } from '../application/reject-donation';
import type { SendCertificate } from '../application/send-certificate';
import type { Donation, DonationInput } from '../domain/donation';
import { NotFoundError } from '../domain/errors';

/** Lo que el navegador necesita para armar el pago. Todo es información pública. */
export interface PaymentSettings {
  destination: string;
  horizonUrl: string;
  networkPassphrase: string;
}

export interface DonationUseCases {
  register: RegisterDonation;
  confirm: ConfirmMoneyDonation;
  reject: RejectDonation;
  sendCertificate: Pick<SendCertificate, 'execute'>;
  donations: Pick<DonationRepository, 'findById'>;
  certificates: Pick<CertificateRepository, 'findByDonationId'> & Pick<CertificateDeliveryRepository, 'findPdf'>;
  payment: PaymentSettings;
}

/** Vista pública de una donación: nunca incluye datos del donante. */
export function toPublicDonation({ id, programCode, memoCode, amountXlm, status, txHash }: Donation) {
  return { id, programCode, memoCode, amountXlm, status, txHash };
}

type ById = { Params: { id: string } };

export function donationRoutes(app: FastifyInstance, useCases: DonationUseCases): void {
  app.post('/api/donations', async (request, reply) => {
    const donation = await useCases.register.execute((request.body ?? {}) as DonationInput);
    return reply.code(201).send({ ...toPublicDonation(donation), payment: useCases.payment });
  });

  app.get<ById>('/api/donations/:id', async (request) => {
    const donation = await useCases.donations.findById(request.params.id);
    if (!donation) throw new NotFoundError('Donación no encontrada');
    const certificate = await useCases.certificates.findByDonationId(donation.id);
    return { ...toPublicDonation(donation), certificate };
  });

  app.post<ById>('/api/donations/:id/confirm', async (request) => {
    const { txHash } = (request.body ?? {}) as { txHash?: unknown };
    return toPublicDonation(await useCases.confirm.execute(request.params.id, String(txHash ?? '')));
  });

  app.post<ById>('/api/donations/:id/reject', async (request) =>
    toPublicDonation(await useCases.reject.execute(request.params.id)),
  );

  /**
   * HU-09: el donante descarga su certificado. Es la única respuesta de estas rutas con datos
   * personales; la llave es el identificador de la donación, que no se publica en ninguna parte.
   */
  app.get<ById>('/api/donations/:id/certificate', async (request, reply) => {
    const pdf = await useCases.certificates.findPdf(request.params.id);
    const certificate = await useCases.certificates.findByDonationId(request.params.id);
    if (!pdf || !certificate?.number) throw new NotFoundError('El certificado aún no está disponible');
    return reply
      .header('content-type', 'application/pdf')
      .header('content-disposition', `attachment; filename="certificado-${certificate.number}.pdf"`)
      .header('cache-control', 'no-store')
      .send(Buffer.from(pdf));
  });

  // HU-08: reintento del donante. Un certificado ya enviado no se vuelve a enviar.
  app.post<ById>('/api/donations/:id/certificate/send', async (request) =>
    useCases.sendCertificate.execute(request.params.id),
  );
}
