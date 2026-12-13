import { randomBytes, randomUUID } from 'node:crypto';
import { parseDonationInput, type Donation, type DonationInput } from '../domain/donation';
import { generateMemoCode } from '../domain/memo';
import { MONEY_PROGRAM } from '../domain/program';
import type { Clock, DonationRepository } from './ports';

/** HU-02: la donación nace pendiente, ligada al programa y sin reparto. */
export class RegisterDonation {
  constructor(
    private readonly donations: DonationRepository,
    private readonly clock: Clock,
  ) {}

  async execute(input: DonationInput): Promise<Donation> {
    const { donor, amountXlm } = parseDonationInput(input);
    const donation: Donation = {
      id: randomUUID(), // no adivinable: sirve como llave de la donación para el donante
      programCode: MONEY_PROGRAM.code,
      memoCode: generateMemoCode(MONEY_PROGRAM, randomBytes),
      type: 'DINERO',
      description: 'Donación en dinero (XLM)',
      amountXlm,
      donor,
      status: 'PENDIENTE',
      txHash: null,
      createdAt: this.clock.now().toISOString(),
      receivedAt: null,
    };
    await this.donations.insert(donation);
    return donation;
  }
}
