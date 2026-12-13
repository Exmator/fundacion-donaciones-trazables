import { describe, expect, it } from 'vitest';
import { explorerTxUrl, formatCop, formatXlm, shortenHash, shortenWallet } from './text';

describe('formato de texto', () => {
  it('acorta wallets y hashes', () => {
    expect(shortenWallet('GAAA1111BBBB2222CCCC3333')).toBe('GAAA…3333');
    expect(shortenHash('a'.repeat(64))).toBe('aaaaaaaa…aaaaaaaa');
    expect(shortenWallet('GABC')).toBe('GABC');
  });

  it('arma el enlace al explorador de testnet', () => {
    expect(explorerTxUrl('abc')).toBe('https://stellar.expert/explorer/testnet/tx/abc');
    expect(explorerTxUrl('abc', 'https://x.test/')).toBe('https://x.test/tx/abc');
  });

  it('da formato colombiano a XLM y COP', () => {
    expect(formatXlm('1234.5')).toBe('1.234,5 XLM');
    expect(formatXlm('75')).toBe('75 XLM');
    expect(formatCop(1250000)).toBe('$ 1.250.000 COP');
  });
});
