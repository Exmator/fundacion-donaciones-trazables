import type { ChainGateway } from '../application/ports';
import type { ChainPayment } from '../domain/payment';

interface Transaction {
  successful: boolean;
  memo_type: string;
  memo?: string;
}

interface Operation {
  type: string;
  asset_type?: string;
  from?: string;
  to?: string;
  amount?: string;
  created_at: string;
  transaction_hash: string;
  transaction_successful: boolean;
  transaction?: Transaction;
}

function toPayment(operation: Operation, tx: Transaction): ChainPayment[] {
  const { type, asset_type, from, to, amount } = operation;
  if (type !== 'payment' || asset_type !== 'native' || !tx.successful || !from || !to || !amount) return [];
  return [
    {
      txHash: operation.transaction_hash,
      memo: tx.memo_type === 'text' ? (tx.memo ?? null) : null,
      from,
      to,
      amountXlm: amount,
      createdAt: operation.created_at,
    },
  ];
}

export class HorizonGateway implements ChainGateway {
  constructor(
    private readonly horizonUrl: string,
    private readonly fetchFn: typeof fetch = fetch,
  ) {}

  /** null cuando Horizon responde 404 (no existe o la cuenta no está fondeada). */
  private async get<T>(path: string): Promise<T | null> {
    const response = await this.fetchFn(`${this.horizonUrl}${path}`, { signal: AbortSignal.timeout(10_000) });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Horizon respondió ${response.status}`);
    return (await response.json()) as T;
  }

  async getPayments(txHash: string): Promise<ChainPayment[]> {
    const tx = await this.get<Transaction>(`/transactions/${txHash}`);
    if (!tx) return [];
    const page = await this.get<{ _embedded: { records: Operation[] } }>(`/transactions/${txHash}/payments`);
    return (page?._embedded.records ?? []).flatMap((operation) => toPayment(operation, tx));
  }

  async listRecentPayments(account: string): Promise<ChainPayment[]> {
    const page = await this.get<{ _embedded: { records: Operation[] } }>(
      `/accounts/${account}/payments?order=desc&limit=200&join=transactions`,
    );
    return (page?._embedded.records ?? []).flatMap((operation) =>
      operation.transaction ? toPayment(operation, operation.transaction) : [],
    );
  }
}
