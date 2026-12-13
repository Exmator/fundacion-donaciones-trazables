import { useCallback, useEffect, useState } from 'react';
import { useAdminApis } from '../../DashboardsProvider';
import type { AdminSessionDto, LoginRequestDto } from '../../shared/dto/auth.dto';

interface SessionState {
  status: 'loading' | 'authenticated' | 'anonymous';
  session: AdminSessionDto | null;
  error: string | null;
}

/** HU-16: estado de la sesión del administrador. */
export function useAdminSession() {
  const { auth } = useAdminApis();
  const [state, setState] = useState<SessionState>({ status: 'loading', session: null, error: null });

  useEffect(() => {
    let cancelled = false;
    auth.getSession().then(
      (session) => {
        if (!cancelled) setState({ status: session ? 'authenticated' : 'anonymous', session, error: null });
      },
      () => {
        if (!cancelled) setState({ status: 'anonymous', session: null, error: null });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [auth]);

  const login = useCallback(
    async (credentials: LoginRequestDto): Promise<boolean> => {
      try {
        const session = await auth.login(credentials);
        setState({ status: 'authenticated', session, error: null });
        return true;
      } catch {
        setState({ status: 'anonymous', session: null, error: 'Correo o contraseña incorrectos' });
        return false;
      }
    },
    [auth],
  );

  const logout = useCallback(async () => {
    await auth.logout();
    setState({ status: 'anonymous', session: null, error: null });
  }, [auth]);

  return { ...state, login, logout };
}
