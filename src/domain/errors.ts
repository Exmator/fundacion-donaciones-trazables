/** Errores por campo, listos para mostrarse al donante. */
export class ValidationError extends Error {
  constructor(public readonly fields: Record<string, string>) {
    super(`Datos inválidos: ${Object.keys(fields).join(', ')}`);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends Error {}
/** La operación no aplica al estado actual de la donación. */
export class ConflictError extends Error {}
/** El pago no existe en la cadena o no coincide con la donación. */
export class PaymentNotVerifiedError extends Error {}

/** La petición es válida pero una regla del negocio no la permite. */
export class RuleError extends Error {}
