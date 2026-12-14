import type { AdminDonationDto, AllocationDto } from '../../shared/dto/donation.dto';
import { stroopsToXlm, xlmToStroops } from '../../shared/format/stroops';

/** XLM ya repartidos entre proyectos. */
export function allocatedXlm(donation: Pick<AdminDonationDto, 'allocations'>): string {
  return stroopsToXlm(donation.allocations.reduce((sum, a) => sum + xlmToStroops(a.amountXlm), 0n));
}

/**
 * XLM recibidos que aún no tienen proyecto ("Sin asignar").
 * Es cero si la donación no está recibida o no es en dinero.
 */
export function unassignedXlm(donation: AdminDonationDto): string {
  if (donation.status !== 'RECIBIDA' || !donation.amountXlm) return '0';
  const left = xlmToStroops(donation.amountXlm) - xlmToStroops(allocatedXlm(donation));
  return stroopsToXlm(left > 0n ? left : 0n);
}

/** HU-24: se puede repartir mientras quede saldo sin asignar. */
export function canAllocate(donation: AdminDonationDto): boolean {
  return unassignedXlm(donation) !== '0';
}

/** Valor en COP de una porción en XLM, proporcional a la tasa guardada con la donación. */
export function valueCopOfXlm(donation: AdminDonationDto, amountXlm: string): number {
  if (!donation.valueCop || !donation.amountXlm) return 0;
  const total = Number(xlmToStroops(donation.amountXlm));
  return Math.round((donation.valueCop * Number(xlmToStroops(amountXlm))) / total);
}

export const valueCopOfAllocation = (donation: AdminDonationDto, allocation: AllocationDto): number =>
  valueCopOfXlm(donation, allocation.amountXlm);
