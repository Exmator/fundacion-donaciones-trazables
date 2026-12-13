import type { ReactNode } from 'react';
import { useAdminSession } from '../hooks/useAdminSession';

interface RequireAdminProps {
  /** Qué mostrar sin sesión; por ejemplo <Navigate to="/admin/login" replace /> de react-router. */
  fallback: ReactNode;
  loading?: ReactNode;
  children: ReactNode;
}

/** HU-16: sin sesión no se renderiza ningún dato; se muestra el fallback (redirección al login). */
export function RequireAdmin({
  fallback,
  loading = <p aria-busy="true">Verificando sesión…</p>,
  children,
}: RequireAdminProps) {
  const { status } = useAdminSession();
  if (status === 'loading') return <>{loading}</>;
  if (status === 'anonymous') return <>{fallback}</>;
  return <>{children}</>;
}
