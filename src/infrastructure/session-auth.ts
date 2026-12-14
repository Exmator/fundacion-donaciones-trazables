import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AdminAuth } from '../application/ports';

export const SESSION_SECONDS = 8 * 60 * 60;
const MAX_FAILURES = 5;
const LOCK_MS = 60_000;

const digest = (value: string) => createHash('sha256').update(value).digest();
/** Compara sin revelar por el tiempo de respuesta cuántos caracteres coinciden. */
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

/**
 * HU-16: un administrador definido por variables de entorno y sesiones en memoria.
 * Sin credenciales configuradas nadie puede entrar.
 */
export class SessionAuth implements AdminAuth {
  private readonly sessions = new Map<string, { email: string; expiresAt: number }>();
  private failures: number[] = [];

  constructor(
    private readonly credentials: { email?: string; password?: string },
    private readonly now: () => number = Date.now,
  ) {}

  login(email: string, password: string): { token: string; email: string } | 'invalid' | 'locked' {
    // Frena la prueba de contraseñas: tras varios fallos hay que esperar un minuto.
    this.failures = this.failures.filter((at) => this.now() - at < LOCK_MS);
    if (this.failures.length >= MAX_FAILURES) return 'locked';

    const expected = this.credentials;
    const emailMatches = same(email.trim().toLowerCase(), (expected.email ?? '').toLowerCase());
    const passwordMatches = same(password, expected.password ?? '');
    if (!expected.email || !expected.password || !emailMatches || !passwordMatches) {
      this.failures.push(this.now());
      return 'invalid';
    }
    const token = randomBytes(32).toString('base64url');
    this.sessions.set(token, { email: expected.email, expiresAt: this.now() + SESSION_SECONDS * 1000 });
    return { token, email: expected.email };
  }

  emailOf(token: string): string | null {
    const session = this.sessions.get(token);
    if (!session || session.expiresAt <= this.now()) {
      this.sessions.delete(token);
      return null;
    }
    return session.email;
  }

  logout(token: string): void {
    this.sessions.delete(token);
  }
}
