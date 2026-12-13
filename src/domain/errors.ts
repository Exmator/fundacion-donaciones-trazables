/** Errores por campo, listos para mostrarse al donante. */
export class ValidationError extends Error {
  constructor(public readonly fields: Record<string, string>) {
    super(`Datos inválidos: ${Object.keys(fields).join(', ')}`);
    this.name = 'ValidationError';
  }
}
