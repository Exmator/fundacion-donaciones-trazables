import { DEFAULT_FUND_USAGE } from '../content/fund-usage';
import { summarizePayments, toPublicTransaction, type IncomingPayment } from '../model/payments';
import type { PublicDashboardApi } from '../ports';

const FOUNDATION = 'GFOUNDATIONDEMOKEYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const hash = (n: number) => n.toString(16).padStart(64, '0');

/** Pagos de ejemplo, del más reciente al más antiguo. */
export const SAMPLE_PAYMENTS: IncomingPayment[] = [
  ['GAAA1111BBBB2222CCCC3333DDDD4444EEEE5555FFFF6666GGGG7777', '75', '2026-12-10T14:05:00Z'],
  ['GBBB2222CCCC3333DDDD4444EEEE5555FFFF6666GGGG7777HHHH8888', '1200.5', '2026-12-08T09:30:00Z'],
  ['GCCC3333DDDD4444EEEE5555FFFF6666GGGG7777HHHH8888IIII9999', '250', '2026-12-05T18:45:00Z'],
  ['GAAA1111BBBB2222CCCC3333DDDD4444EEEE5555FFFF6666GGGG7777', '30', '2026-12-01T11:10:00Z'],
].map(([from, amount, created_at], i) => ({
  id: String(1000 - i),
  paging_token: String(1000 - i),
  type: 'payment',
  created_at,
  transaction_hash: hash(i + 1),
  asset_type: 'native',
  from,
  to: FOUNDATION,
  amount,
}));

export function createMockPublicApi(payments: IncomingPayment[] = SAMPLE_PAYMENTS): PublicDashboardApi {
  return {
    async getTotalDonated() {
      const summary = summarizePayments(payments);
      return {
        programName: 'Donación monetaria',
        amountXlm: summary.amountXlm,
        paymentsCount: summary.count,
        asOf: new Date().toISOString(),
      };
    },
    async listTransactions({ cursor, limit = 20 } = {}) {
      const start = cursor ? Number(cursor) : 0;
      const slice = payments.slice(start, start + limit);
      const end = start + slice.length;
      return {
        items: slice.map((p) => toPublicTransaction(p)),
        nextCursor: end < payments.length ? String(end) : null,
      };
    },
    async getFundUsage() {
      return DEFAULT_FUND_USAGE;
    },
  };
}
