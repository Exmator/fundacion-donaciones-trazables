import type { AdminDonationDto } from '../../shared/dto/donation.dto';
import type { DonorSummaryDto } from '../../shared/dto/donor.dto';
import { addXlm } from '../../shared/format/stroops';

/** "1.000.000.001" y "1000000001" son el mismo donante. */
export function normalizeDocumentId(raw: string): string {
  return raw.replace(/[.\s]/g, '').toUpperCase();
}

/** Agrupa por cédula o NIT (HU-20). Los totales cuentan solo donaciones recibidas. */
export function groupDonors(donations: AdminDonationDto[]): DonorSummaryDto[] {
  const groups = new Map<string, DonorSummaryDto>();
  for (const d of donations) {
    const documentId = normalizeDocumentId(d.donor.documentId);
    const current = groups.get(documentId) ?? {
      documentId,
      name: d.donor.name,
      personType: d.donor.personType,
      donationsCount: 0,
      receivedValueCop: 0,
      receivedXlm: '0',
    };
    const received = d.status === 'RECIBIDA';
    groups.set(documentId, {
      ...current,
      donationsCount: current.donationsCount + 1,
      receivedValueCop: current.receivedValueCop + (received ? (d.valueCop ?? 0) : 0),
      receivedXlm: received && d.amountXlm ? addXlm(current.receivedXlm, d.amountXlm) : current.receivedXlm,
    });
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

export function donationsOfDonor(donations: AdminDonationDto[], documentId: string): AdminDonationDto[] {
  const target = normalizeDocumentId(documentId);
  return donations.filter((d) => normalizeDocumentId(d.donor.documentId) === target);
}
