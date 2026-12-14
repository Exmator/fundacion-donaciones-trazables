export class UnauthorizedError extends Error {
  constructor() {
    super('Sesión no válida');
    this.name = 'UnauthorizedError';
  }
}

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/** Ignora valores vacíos, `undefined` y `false`; `true` se envía como "true". */
export function toQueryString(params: Record<string, string | boolean | undefined>): string {
  const entries = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== false && value !== '')
    .map(([key, value]) => [key, String(value)] as [string, string]);
  return entries.length ? `?${new URLSearchParams(entries)}` : '';
}

/** Cliente JSON con cookie de sesión (httpOnly). 401 se convierte en UnauthorizedError. */
export function createHttpClient(baseUrl: string, fetchFn: typeof fetch = fetch) {
  async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await fetchFn(`${baseUrl}${path}`, {
      method,
      credentials: 'include',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.status === 401) throw new UnauthorizedError();
    if (!response.ok) throw new HttpError(response.status, `Error ${response.status} en ${method} ${path}`);
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }
  return {
    get: <T>(path: string) => request<T>('GET', path),
    post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
    put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
    patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  };
}

export type HttpClient = ReturnType<typeof createHttpClient>;
