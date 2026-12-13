// Los montos de Stellar tienen hasta 7 decimales. Se suman como enteros (stroops)
// para evitar errores de coma flotante.
const STROOPS_PER_XLM = 10000000n;

export function xlmToStroops(value: string): bigint {
  const match = /^(\d+)(?:\.(\d{1,7}))?$/.exec(value.trim());
  if (!match) throw new Error(`Monto XLM inválido: ${value}`);
  const whole = BigInt(match[1]);
  const fraction = BigInt((match[2] ?? '').padEnd(7, '0'));
  return whole * STROOPS_PER_XLM + fraction;
}

export function stroopsToXlm(stroops: bigint): string {
  const whole = stroops / STROOPS_PER_XLM;
  const fraction = (stroops % STROOPS_PER_XLM).toString().padStart(7, '0').replace(/0+$/, '');
  return fraction ? `${whole}.${fraction}` : `${whole}`;
}

export function addXlm(a: string, b: string): string {
  return stroopsToXlm(xlmToStroops(a) + xlmToStroops(b));
}

export function sumXlm(values: string[]): string {
  return stroopsToXlm(values.reduce((acc, v) => acc + xlmToStroops(v), 0n));
}
