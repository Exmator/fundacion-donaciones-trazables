import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/** Cada entrada se aplica una sola vez; nunca editar una ya publicada, agregar otra. */
const MIGRATIONS: string[] = [
  `CREATE TABLE donations (
     id TEXT PRIMARY KEY,
     program_code TEXT NOT NULL,
     type TEXT NOT NULL,
     description TEXT NOT NULL,
     amount_xlm TEXT NOT NULL,
     donor_name TEXT NOT NULL,
     donor_document_id TEXT NOT NULL,
     donor_person_type TEXT NOT NULL,
     donor_email TEXT NOT NULL,
     status TEXT NOT NULL CHECK (status IN ('PENDIENTE', 'RECIBIDA', 'RECHAZADA')),
     tx_hash TEXT UNIQUE,
     created_at TEXT NOT NULL,
     received_at TEXT
   )`,
  // HU-06. El relleno cubre filas creadas antes de existir el memo.
  `ALTER TABLE donations ADD COLUMN memo_code TEXT;
   UPDATE donations SET memo_code = program_code || '-' || hex(randomblob(4));
   CREATE UNIQUE INDEX donations_memo_code ON donations (memo_code)`,
];

export function openDatabase(path: string): DatabaseSync {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  const { user_version: applied } = db.prepare('PRAGMA user_version').get() as { user_version: number };
  MIGRATIONS.slice(applied).forEach((sql, index) => {
    db.exec(`BEGIN; ${sql}; PRAGMA user_version = ${applied + index + 1}; COMMIT;`);
  });
  return db;
}
