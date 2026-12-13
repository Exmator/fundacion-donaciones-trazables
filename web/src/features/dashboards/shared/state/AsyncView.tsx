import type { ReactNode } from 'react';

interface AsyncViewProps {
  status: 'loading' | 'success' | 'error';
  hasData: boolean;
  onRetry?: () => void;
  children: ReactNode;
}

/** Mensajes mínimos de carga y error; cada vista puede reemplazarlos con su propio diseño. */
export function AsyncView({ status, hasData, onRetry, children }: AsyncViewProps) {
  if (!hasData && status === 'error') {
    return (
      <p role="alert" className="async-error">
        No se pudo cargar la información.{' '}
        {onRetry && (
          <button type="button" onClick={onRetry}>
            Reintentar
          </button>
        )}
      </p>
    );
  }
  if (!hasData) {
    return (
      <p aria-busy="true" className="async-loading">
        Cargando…
      </p>
    );
  }
  return <>{children}</>;
}
