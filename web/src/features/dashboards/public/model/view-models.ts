import { formatDateTime, formatXlm, shortenHash } from '../../shared/format/text';
import type { PublicProjectsDto, PublicTransactionDto, TotalDonatedDto } from '../../shared/dto/public.dto';

export interface TotalView {
  programName: string;
  amountLabel: string;
  paymentsLabel: string;
  updatedAtLabel: string;
}

export interface TransactionView {
  key: string;
  hash: string;
  hashShort: string;
  amountLabel: string;
  dateLabel: string;
  wallet: string;
  explorerUrl: string;
}

export function toTotalView(dto: TotalDonatedDto): TotalView {
  return {
    programName: dto.programName,
    amountLabel: formatXlm(dto.amountXlm),
    paymentsLabel:
      dto.paymentsCount === 1 ? '1 donación recibida' : `${dto.paymentsCount} donaciones recibidas`,
    updatedAtLabel: formatDateTime(dto.asOf),
  };
}

export function toTransactionView(dto: PublicTransactionDto): TransactionView {
  return {
    key: dto.id,
    hash: dto.hash,
    hashShort: shortenHash(dto.hash),
    amountLabel: formatXlm(dto.amountXlm),
    dateLabel: formatDateTime(dto.createdAt),
    wallet: dto.walletShort,
    explorerUrl: dto.explorerUrl,
  };
}

export const AMOUNTS_DISCLAIMER =
  'Estos montos los declara la fundación al repartir cada donación recibida. ' +
  'A diferencia del total y de las transacciones, no se verifican en la cadena de bloques.';

export interface ProjectView {
  id: string;
  title: string;
  description: string;
  amountLabel: string | null;
}

export interface ProjectsView {
  items: ProjectView[];
  unassignedLabel: string | null;
  /** Aviso obligatorio cuando se muestran montos; null si no hay montos. */
  disclaimer: string | null;
}

/** HU-12 y HU-26: los proyectos con su monto repartido y el aviso de que lo declara la fundación. */
export function toProjectsView(dto: PublicProjectsDto): ProjectsView {
  const hasAmounts = dto.unassignedXlm !== null || dto.projects.some((p) => p.allocatedXlm !== null);
  return {
    items: dto.projects.map((p) => ({
      id: p.id,
      title: p.name,
      description: p.description,
      amountLabel: p.allocatedXlm === null ? null : formatXlm(p.allocatedXlm),
    })),
    unassignedLabel: dto.unassignedXlm === null ? null : formatXlm(dto.unassignedXlm),
    disclaimer: hasAmounts ? AMOUNTS_DISCLAIMER : null,
  };
}
