import { describe, expect, it } from 'vitest';
import { addXlm, stroopsToXlm, sumXlm, xlmToStroops } from './stroops';

describe('stroops', () => {
  it('convierte XLM a stroops y de vuelta sin perder decimales', () => {
    expect(xlmToStroops('1.5')).toBe(15000000n);
    expect(stroopsToXlm(15000000n)).toBe('1.5');
    expect(stroopsToXlm(xlmToStroops('0.0000001'))).toBe('0.0000001');
  });

  it('suma sin errores de coma flotante', () => {
    expect(addXlm('0.1', '0.2')).toBe('0.3');
    expect(sumXlm(['1200.5', '250', '75', '30'])).toBe('1555.5');
    expect(sumXlm([])).toBe('0');
  });

  it('rechaza montos inválidos', () => {
    expect(() => xlmToStroops('abc')).toThrow();
    expect(() => xlmToStroops('1.12345678')).toThrow();
  });
});
