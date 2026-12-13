// Copia a un archivo el PDF del último certificado (o del número indicado).
// Contiene datos del donante: solo se saca con acceso a la base privada.
import { writeFileSync } from 'node:fs';
import { readConfig } from '../src/infrastructure/config';
import { openDatabase } from '../src/infrastructure/db/database';

const db = openDatabase(readConfig(process.env).dbPath);
const number = process.argv[2] ?? null;
const row = db
  .prepare(
    `SELECT number, pdf FROM certificates WHERE pdf IS NOT NULL AND (?1 IS NULL OR number = ?1)
     ORDER BY sequence DESC LIMIT 1`,
  )
  .get(number) as { number: string; pdf: Uint8Array } | undefined;
if (!row) throw new Error('No hay certificados generados todavía');

const target = process.env.OUT ?? 'certificado.pdf';
writeFileSync(target, row.pdf);
console.log(`Certificado ${row.number} guardado en ${target}`);
