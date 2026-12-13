import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { classifyMemo, generateMemoCode, UNCLASSIFIED } from './memo';
import { MONEY_PROGRAM } from './program';

describe('memo de la donación (HU-06)', () => {
  it('genera un código con prefijo del programa que cabe en 28 bytes', () => {
    const memo = generateMemoCode(MONEY_PROGRAM, randomBytes);
    expect(memo).toMatch(/^DM-[0-9A-Z]{8}$/);
    expect(Buffer.byteLength(memo)).toBeLessThanOrEqual(28);
  });

  it('identifica el programa leyendo solo el memo', () => {
    expect(classifyMemo('DM-7F3K9Q2A')).toBe('Donación monetaria');
  });

  it.each([undefined, '', 'hola', 'XX-7F3K9Q2A', 'DM-7F3K', 'DM-7F3K9Q2I'])(
    'clasifica "%s" como sin clasificar',
    (memo) => {
      expect(classifyMemo(memo)).toBe(UNCLASSIFIED);
    },
  );
});
