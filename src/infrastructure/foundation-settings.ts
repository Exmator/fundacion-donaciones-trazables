import type { FoundationSettings } from '../domain/certificate';

const TEST_MARK = '(dato de prueba)';

/** Datos legales y firmantes por variables de entorno; lo que falte queda marcado como de prueba. */
export function readFoundationSettings(env: Record<string, string | undefined>): FoundationSettings {
  const value = (name: string, placeholder: string) => env[name]?.trim() || `${placeholder} ${TEST_MARK}`;
  return {
    name: env.FOUNDATION_NAME?.trim() || 'Fundación Semillas de Amor',
    nit: value('FOUNDATION_NIT', '900.000.000-0'),
    entityType: env.FOUNDATION_ENTITY_TYPE?.trim() || 'Entidad Sin Ánimo de Lucro (ESAL)',
    rte: value('FOUNDATION_RTE', 'Sin constancia'),
    legalRepresentative: value('FOUNDATION_LEGAL_REPRESENTATIVE', 'Representante Ejemplo'),
    accountant: value('FOUNDATION_ACCOUNTANT', 'Contador Ejemplo'),
  };
}
