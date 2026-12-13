export interface Program {
  code: string; // prefijo del memo
  name: string;
}

/** En el MVP hay un solo programa; el donante no elige proyectos. */
export const MONEY_PROGRAM: Program = { code: 'DM', name: 'Donación monetaria' };
export const PROGRAMS: readonly Program[] = [MONEY_PROGRAM];
