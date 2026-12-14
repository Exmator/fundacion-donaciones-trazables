import type { AdminDonationDto, ProjectDto } from '../domain/admin-rules';
import type { Certificate, CertificateContent, CertificateStatus, Valuation } from '../domain/certificate';
import type { Donation } from '../domain/donation';
import type { ChainPayment } from '../domain/payment';

export interface DonationRepository {
  insert(donation: Donation): Promise<void>;
  findById(id: string): Promise<Donation | null>;
  findByMemoCode(memoCode: string): Promise<Donation | null>;
  /** Devuelve false si ya estaba recibida o el pago ya se usó: nunca se confirma dos veces. */
  markReceived(id: string, txHash: string, receivedAt: string): Promise<boolean>;
  /** Solo desde pendiente. */
  markRejected(id: string): Promise<void>;
  /** La tasa se guarda una sola vez: el certificado no cambia después. */
  saveValuation(id: string, valuation: Valuation): Promise<void>;
  findValuation(id: string): Promise<Valuation | null>;
}

export interface Clock {
  now(): Date;
}

export interface ChainGateway {
  /** Pagos en XLM de una transacción exitosa; vacío si no existe. */
  getPayments(txHash: string): Promise<ChainPayment[]>;
  /** Pagos más recientes que ha recibido la cuenta. */
  listRecentPayments(account: string): Promise<ChainPayment[]>;
}

export interface ExchangeRateProvider {
  /** COP por 1 XLM. */
  getXlmCop(): Promise<{ rate: number; isFallback: boolean }>;
}

export interface CertificateRepository {
  findByDonationId(donationId: string): Promise<Certificate | null>;
  /** Aparta el consecutivo de la donación (NO_GENERADO); si ya existe devuelve el mismo. */
  reserve(donationId: string): Promise<{ sequence: number; status: CertificateStatus }>;
  saveGenerated(donationId: string, number: string, pdf: Uint8Array, issuedAt: string): Promise<void>;
  /** Donaciones recibidas que aún no tienen PDF. */
  listPendingDonationIds(): Promise<string[]>;
}

export interface CertificateRenderer {
  render(content: CertificateContent): Promise<Uint8Array>;
}

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  attachments: { filename: string; content: Uint8Array }[];
}

/** La fundación cambia de proveedor con otra implementación o configuración. */
export interface Mailer {
  send(message: MailMessage): Promise<{ ok: boolean; detail?: string }>;
}

export interface CertificateDeliveryRepository {
  findByDonationId(donationId: string): Promise<Certificate | null>;
  findPdf(donationId: string): Promise<Uint8Array | null>;
  saveDelivery(donationId: string, result: { ok: boolean; detail?: string }, at: string): Promise<void>;
  /** Generados o fallidos que aún tienen intentos automáticos. */
  listUnsentDonationIds(maxAttempts: number): Promise<string[]>;
}

export interface AdminReadModel {
  listProjects(): Promise<ProjectDto[]>;
  listDonations(): Promise<AdminDonationDto[]>;
}

export interface AdminAuth {
  login(email: string, password: string): { token: string; email: string } | 'invalid' | 'locked';
  /** null si no hay sesión o ya venció. */
  emailOf(token: string): string | null;
  logout(token: string): void;
}

export interface NewAllocation {
  donationId: string;
  projectId: string;
  amountXlm: string;
  allocatedBy: string;
  allocatedAt: string;
}

export interface AllocationRepository {
  /** false si el monto ya no cabe en lo que falta por repartir. */
  addIfAvailable(allocation: NewAllocation): Promise<boolean>;
}

export interface ProjectRepository {
  insert(project: ProjectDto): Promise<void>;
  update(project: ProjectDto): Promise<void>;
  /** false si el proyecto ya tiene dinero asignado: no se desactiva. */
  deactivateIfUnused(id: string): Promise<boolean>;
}
