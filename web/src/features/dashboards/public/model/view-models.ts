import { formatDateTime, formatXlm, shortenHash } from '../../shared/format/text';
import type { PublicTransactionDto, TotalDonatedDto } from '../../shared/dto/public.dto';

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
