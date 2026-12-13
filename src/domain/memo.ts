// El memo enlaza el pago público con el registro privado sin revelar nada del donante.
// Formato: CÓDIGO_DE_PROGRAMA-8 caracteres aleatorios, p. ej. DM-7F3K9Q2A (11 de 28 bytes).
import { PROGRAMS, type Program } from './program';

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // sin I, L, O ni U (se confunden)
const CODE_LENGTH = 8;
const MEMO_PATTERN = new RegExp(`^([A-Z]{2})-[${ALPHABET}]{${CODE_LENGTH}}$`);
export const UNCLASSIFIED = 'Sin clasificar';

export type RandomBytes = (size: number) => Uint8Array;

export function generateMemoCode(program: Program, randomBytes: RandomBytes): string {
  // 256 es múltiplo de 32: cada carácter tiene la misma probabilidad.
  const code = Array.from(randomBytes(CODE_LENGTH), (byte) => ALPHABET[byte % ALPHABET.length]).join('');
  return `${program.code}-${code}`;
}

/** Programa de un memo leído de la cadena, sin consultar la base de datos. */
export function programOfMemo(memo: string | null | undefined): Program | null {
  const prefix = MEMO_PATTERN.exec(memo ?? '')?.[1];
  return PROGRAMS.find((program) => program.code === prefix) ?? null;
}

export function classifyMemo(memo: string | null | undefined): string {
  return programOfMemo(memo)?.name ?? UNCLASSIFIED;
}
