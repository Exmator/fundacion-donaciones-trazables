import { describe, expect, it } from 'vitest';
import { seedProjects } from '../../web/src/features/dashboards/admin/adapters/mock-admin-seed';
import { openDatabase } from '../infrastructure/db/database';
import { SqliteAdminReadModel } from '../infrastructure/db/sqlite-admin-read-model';
import { SqliteDonationRepository } from '../infrastructure/db/sqlite-donation-repository';
import { GetPublicProjects } from './get-public-projects';
import { RegisterDonation } from './register-donation';

async function setup() {
  const db = openDatabase(':memory:');
  const donations = new SqliteDonationRepository(db);
  const { id } = await new RegisterDonation(donations, { now: () => new Date() }).execute({
    name: 'Persona de Prueba',
    documentId: '1000000001',
    personType: 'NATURAL',
    email: 'prueba@example.com',
    amountXlm: '10',
  });
  const model = new SqliteAdminReadModel(db);
  return { db, donations, id, model, publicProjects: new GetPublicProjects(model) };
}

const amounts = (result: Awaited<ReturnType<GetPublicProjects['execute']>>) =>
  Object.fromEntries(result.projects.map((p) => [p.id, p.allocatedXlm]));

describe('proyectos del tablero público (HU-12 y HU-26)', () => {
  it('precarga los mismos seis proyectos que usan las pantallas', async () => {
    const { model } = await setup();
    expect((await model.listProjects()).map((p) => p.id)).toEqual(seedProjects().map((p) => p.id));
  });

  it('no cuenta las donaciones que no se han recibido', async () => {
    const { publicProjects } = await setup();
    const result = await publicProjects.execute();
    expect(result.unassignedXlm).toBe('0');
    expect(new Set(Object.values(amounts(result)))).toEqual(new Set(['0']));
  });

  it('suma los repartos y deja el resto sin asignar, sin datos personales', async () => {
    const { db, donations, id, publicProjects } = await setup();
    await donations.markReceived(id, 'a'.repeat(64), '2026-12-13T15:00:00Z');
    db.prepare(
      `INSERT INTO allocations (donation_id, project_id, amount_xlm, allocated_by, allocated_at)
       VALUES (?, 'salarios', '4.5', 'admin@fundacion.test', '2026-12-13T16:00:00Z')`,
    ).run(id);
    const result = await publicProjects.execute();
    expect(amounts(result).salarios).toBe('4.5');
    expect(result.unassignedXlm).toBe('5.5');
    expect(JSON.stringify(result)).not.toMatch(/Persona de Prueba|1000000001|prueba@example|admin@/);
  });

  it('oculta un proyecto desactivado solo si no tiene dinero', async () => {
    const { db, publicProjects } = await setup();
    db.prepare(`UPDATE projects SET active = 0 WHERE id = 'tangibles'`).run();
    expect((await publicProjects.execute()).projects).toHaveLength(5);
  });
});
