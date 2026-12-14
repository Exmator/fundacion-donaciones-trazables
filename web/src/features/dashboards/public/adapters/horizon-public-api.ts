import type { DashboardsConfig } from '../../shared/config';
import {
  isIncomingNativePayment,
  summarizePayments,
  toPublicTransaction,
  type HorizonPaymentRecord,
  type IncomingPayment,
} from '../model/payments';
import type { PublicDashboardApi, PublicProjectsSource } from '../ports';
import { createStaticProjectsSource } from './projects-sources';

const PAGE_SIZE = 200; // máximo de Horizon
const MAX_PAGES = 50; // tope de seguridad: 10.000 pagos

interface HorizonPage {
  _embedded: { records: HorizonPaymentRecord[] };
}

export interface HorizonPublicApiOptions {
  config: Pick<DashboardsConfig, 'foundationPublicKey' | 'horizonUrl' | 'explorerBaseUrl' | 'programName'>;
  /** De dónde salen los proyectos y montos repartidos; por defecto, los seis sin montos. */
  projects?: PublicProjectsSource;
  fetchFn?: typeof fetch;
  now?: () => Date;
}

/** Lee los pagos recibidos por la cuenta de la fundación directamente de Horizon (testnet). */
export function createHorizonPublicApi(options: HorizonPublicApiOptions): PublicDashboardApi {
  const {
    config,
    projects = createStaticProjectsSource(),
    fetchFn = fetch,
    now = () => new Date(),
  } = options;
  const key = config.foundationPublicKey;

  async function fetchRecords(cursor?: string): Promise<HorizonPaymentRecord[]> {
    const params = new URLSearchParams({
      order: 'desc',
      limit: String(PAGE_SIZE),
      include_failed: 'false',
    });
    if (cursor) params.set('cursor', cursor);
    const response = await fetchFn(`${config.horizonUrl}/accounts/${key}/payments?${params}`);
    if (response.status === 404) return []; // cuenta aún sin fondear
    if (!response.ok) throw new Error(`Horizon respondió ${response.status}`);
    const body = (await response.json()) as HorizonPage;
    return body._embedded.records;
  }

  async function collectAllIncoming(): Promise<IncomingPayment[]> {
    const all: IncomingPayment[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < MAX_PAGES; page++) {
      const records = await fetchRecords(cursor);
      all.push(...records.filter((r): r is IncomingPayment => isIncomingNativePayment(r, key)));
      if (records.length < PAGE_SIZE) break;
      cursor = records[records.length - 1].paging_token;
    }
    return all;
  }

  return {
    async getTotalDonated() {
      const summary = summarizePayments(await collectAllIncoming());
      return {
        programName: config.programName,
        amountXlm: summary.amountXlm,
        paymentsCount: summary.count,
        asOf: now().toISOString(),
      };
    },

    async listTransactions({ cursor, limit = 20 } = {}) {
      const items: IncomingPayment[] = [];
      let next: string | null = null;
      let current = cursor;
      for (let page = 0; page < MAX_PAGES; page++) {
        const records = await fetchRecords(current);
        for (const record of records) {
          if (!isIncomingNativePayment(record, key)) continue;
          items.push(record);
          if (items.length === limit) {
            next = record.paging_token;
            break;
          }
        }
        if (next !== null || records.length < PAGE_SIZE) break;
        current = records[records.length - 1].paging_token;
      }
      return { items: items.map((p) => toPublicTransaction(p, config.explorerBaseUrl)), nextCursor: next };
    },

    getProjects: () => projects.getProjects(),
  };
}
