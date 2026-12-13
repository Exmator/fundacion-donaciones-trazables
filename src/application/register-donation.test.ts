import { describe, expect, it } from 'vitest';
import { ValidationError } from '../domain/errors';
import { openDatabase } from '../infrastructure/db/database';
import { SqliteDonationRepository } from '../infrastructure/db/sqlite-donation-repository';
import { RegisterDonation } from './register-donation';

const INPUT = {
  name: 'Persona de Prueba',
  documentId: '1.000.000.001',
  personType: 'NATURAL',
  email: 'Prueba@Example.com',
  amountXlm: '12.5',
};

function setup() {
  const repository = new SqliteDonationRepository(openDatabase(':memory:'));
  const clock = { now: () => new Date('2026-12-12T15:00:00Z') };
  return { repository, register: new RegisterDonation(repository, clock) };
}

describe('RegisterDonation (HU-02)', () => {
  it('guarda la donación pendiente con los datos normalizados', async () => {
    const { repository, register } = setup();
    const { id } = await register.execute(INPUT);
    const saved = await repository.findById(id);
    expect(saved).toMatchObject({ status: 'PENDIENTE', programCode: 'DM', amountXlm: '12.5', txHash: null });
    expect(saved?.donor).toMatchObject({ documentId: '1000000001', email: 'prueba@example.com' });
  });

  it('rechaza datos incompletos indicando cada campo', async () => {
    const { register } = setup();
    const error = await register.execute({ amountXlm: '0' }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ValidationError);
    expect(Object.keys((error as ValidationError).fields).sort()).toEqual(
      ['amountXlm', 'documentId', 'email', 'name', 'personType'],
    );
  });

  it.each(['-1', '1.00000001', 'abc', '1e3', ''])('no acepta el monto "%s"', async (amountXlm) => {
    await expect(setup().register.execute({ ...INPUT, amountXlm })).rejects.toThrow(ValidationError);
  });
});

describe('vínculo entre donación y memo (HU-06)', () => {
  it('encuentra el registro privado con el código del memo', async () => {
    const { repository, register } = setup();
    const first = await register.execute(INPUT);
    const second = await register.execute(INPUT);
    expect(first.memoCode).not.toBe(second.memoCode);
    expect((await repository.findByMemoCode(second.memoCode))?.id).toBe(second.id);
    expect(await repository.findByMemoCode('DM-00000000')).toBeNull();
  });

  it('no incluye datos personales en el memo', async () => {
    const { memoCode, donor } = await setup().register.execute(INPUT);
    expect(memoCode).not.toContain(donor.documentId);
    expect(memoCode).toMatch(/^DM-[0-9A-Z]{8}$/);
  });
});
