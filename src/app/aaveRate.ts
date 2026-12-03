import { useEffect, useState } from 'react';

/**
 * Live Aave V3 USDC supply rate (Ethereum), read straight from Aave's Pool
 * contract over public RPC. Used as the nUSD rate ("same as Aave").
 *
 * Pool.getReserveData(USDC) -> word 2 = currentLiquidityRate (ray, 1e27, APR).
 */
const POOL = '0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2'; // Aave V3 Pool, Ethereum
const USDC = 'a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48';
const RPCS = ['https://ethereum-rpc.publicnode.com', 'https://eth.llamarpc.com', 'https://cloudflare-eth.com'];
const TTL = 5 * 60_000;

export type AaveRate = { apr: number; apy: number; at: number };

let memo: AaveRate | null = null;
let pending: Promise<AaveRate> | null = null;

async function read(): Promise<AaveRate> {
  const data = '0x35ea6a75' + USDC.padStart(64, '0'); // getReserveData(address)
  let lastErr: unknown;
  for (const url of RPCS) {
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: POOL, data }, 'latest'] }),
      });
      const j = await r.json();
      const hex: string = j?.result ?? '';
      if (hex.length < 2 + 64 * 3) throw new Error('bad response');
      const word = hex.slice(2 + 64 * 2, 2 + 64 * 3);
      const ray = Number(BigInt('0x' + word)) / 1e27; // annual rate, e.g. 0.034
      const secs = 31_536_000;
      const apy = Math.pow(1 + ray / secs, secs) - 1;
      return { apr: ray * 100, apy: apy * 100, at: Date.now() };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

export function getAaveRate(): Promise<AaveRate> {
  if (memo && Date.now() - memo.at < TTL) return Promise.resolve(memo);
  if (pending) return pending;
  pending = read()
    .then((r) => (memo = r))
    .finally(() => {
      pending = null;
    });
  return pending;
}

/** Returns the live Aave USDC rate, or null while loading / if every RPC fails. */
export function useAaveRate(enabled = true): AaveRate | null {
  const [rate, setRate] = useState<AaveRate | null>(memo);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const tick = () =>
      getAaveRate()
        .then((r) => alive && setRate(r))
        .catch(() => {});
    tick();
    const t = setInterval(tick, TTL);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [enabled]);
  return rate;
}
