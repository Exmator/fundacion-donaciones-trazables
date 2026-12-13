export const STELLAR_TESTNET_EXPLORER = 'https://stellar.expert/explorer/testnet';

export function shortenMiddle(value: string, head: number, tail: number): string {
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

export const shortenWallet = (publicKey: string): string => shortenMiddle(publicKey, 4, 4);
export const shortenHash = (hash: string): string => shortenMiddle(hash, 8, 8);

export function explorerTxUrl(hash: string, baseUrl: string = STELLAR_TESTNET_EXPLORER): string {
  return `${baseUrl.replace(/\/+$/, '')}/tx/${hash}`;
}

export function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** "1234.5" → "1.234,5 XLM" */
export function formatXlm(amount: string): string {
  const [whole, fraction] = amount.split('.');
  const grouped = groupThousands(whole);
  return `${fraction ? `${grouped},${fraction}` : grouped} XLM`;
}

/** 1250000 → "$ 1.250.000 COP" */
export function formatCop(value: number): string {
  return `$ ${groupThousands(String(Math.round(value)))} COP`;
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Bogota',
  }).format(new Date(iso));
}
