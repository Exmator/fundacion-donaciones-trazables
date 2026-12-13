import type { Donation } from '../domain/donation';

export interface DonationRepository {
  insert(donation: Donation): Promise<void>;
  findById(id: string): Promise<Donation | null>;
  findByMemoCode(memoCode: string): Promise<Donation | null>;
}

export interface Clock {
  now(): Date;
}
