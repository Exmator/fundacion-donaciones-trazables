import type { ExchangeRateProvider } from '../application/ports';

const URL = 'https://api.coinbase.com/v2/exchange-rates?currency=XLM';

/** Tasa XLM→COP del momento; si la API falla usa la de respaldo y lo indica. */
export class CoinbaseRateProvider implements ExchangeRateProvider {
  constructor(
    private readonly fallbackRate: number,
    private readonly fetchFn: typeof fetch = fetch,
  ) {}

  async getXlmCop(): Promise<{ rate: number; isFallback: boolean }> {
    try {
      const response = await this.fetchFn(URL, { signal: AbortSignal.timeout(5_000) });
      const body = (await response.json()) as { data?: { rates?: { COP?: string } } };
      const rate = Number(body.data?.rates?.COP);
      if (response.ok && rate > 0) return { rate: Math.round(rate * 100) / 100, isFallback: false };
    } catch {
      // Sin red o respuesta inesperada: se usa el respaldo.
    }
    return { rate: this.fallbackRate, isFallback: true };
  }
}
