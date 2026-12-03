/**
 * Montra (Elysium launchpad) on-chain trading helpers — no web3 library.
 *
 * Flow (from https://montramarkets.xyz/docs/build):
 *   registry.get("lens" | "router")      -> contract addresses
 *   lens.tokenView(token)                -> PoolView (fully static, 50 words):
 *       words 0-4  = PoolKey (currency0, currency1, fee, tickSpacing, hooks)
 *       word 9     = config.quoteIsCurrency0
 *   router.quoteExactIn(key, zeroForOne, amountIn)            (eth_call)
 *   router.swapExactIn((key, zeroForOne, amountIn, minOut, recipient, deadline))
 * A buy spends the quote asset: zeroForOne = quoteIsCurrency0. A sell is the opposite.
 * Native HYPE is the zero address and is sent as msg.value; ERC-20 input needs approve(router).
 */

import { getProvider } from './useWallet';

/** Public Elysium RPC, or a private one (e.g. Alchemy) set in VITE_ELYSIUM_RPC. */
export const ELYSIUM_RPC: string = (import.meta as any).env?.VITE_ELYSIUM_RPC || 'https://rpc.elysium.kinetiq.xyz';
export const ZERO = '0x0000000000000000000000000000000000000000';
const REGISTRY = '0xf1e2fa75422f889e565f3142bdbf60b28dce2aa7';
const API = 'https://api.montramarkets.xyz';

// function selectors (keccak-256 of the signature, first 4 bytes)
const SEL = {
  get: '0x8eaa6ac0', // get(bytes32)
  tokenView: '0x72d9d212', // tokenView(address)
  quoteExactIn: '0x9efe7d00', // quoteExactIn((address,address,uint24,int24,address),bool,uint128)
  swapExactIn: '0x9bfaf204', // swapExactIn(((address,address,uint24,int24,address),bool,uint128,uint128,address,uint256))
  balanceOf: '0x70a08231',
  allowance: '0xdd62ed3e',
  approve: '0x095ea7b3',
};

const word = (hex: string) => hex.replace(/^0x/, '').toLowerCase().padStart(64, '0');
const uint = (v: bigint) => v.toString(16).padStart(64, '0');
const words = (hex: string) => (hex.replace(/^0x/, '').match(/.{64}/g) ?? []) as string[];

// ---- RPC: at most 3 requests in flight, retry with backoff when rate-limited ----
let inFlight = 0;
const queue: (() => void)[] = [];
async function slot<T>(fn: () => Promise<T>): Promise<T> {
  if (inFlight >= 3) await new Promise<void>((r) => queue.push(r));
  inFlight++;
  try {
    return await fn();
  } finally {
    inFlight--;
    queue.shift()?.();
  }
}

const isRateLimit = (e: any) => /rate limit|too many|429/i.test(String(e?.message ?? e));

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await slot(fn);
    } catch (e) {
      if (!isRateLimit(e) || i >= 4) throw e;
      await new Promise((r) => setTimeout(r, 400 * 2 ** i + Math.random() * 200));
    }
  }
}

async function rawRpc(method: string, params: unknown[]): Promise<any> {
  const r = await fetch(ELYSIUM_RPC, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  if (r.status === 429) throw new Error('Rate limit');
  const j = await r.json();
  if (j.error) throw new Error(j.error.message ?? `${method} failed`);
  return j.result;
}

const rpc = (method: string, params: unknown[]) => withRetry(() => rawRpc(method, params));

// chain id of the connected wallet, cached briefly so reads don't ask every time
let chainMemo: { id: string; at: number } | null = null;
async function walletOnElysium(): Promise<boolean> {
  const eth = getProvider();
  if (!eth) return false;
  if (chainMemo && Date.now() - chainMemo.at < 5000) return chainMemo.id === '0x1863d';
  try {
    const id = String(await eth.request({ method: 'eth_chainId' })).toLowerCase();
    chainMemo = { id, at: Date.now() };
    return id === '0x1863d';
  } catch {
    return false;
  }
}

/** eth_call through the wallet when it is on Elysium, otherwise the RPC; retried when rate-limited. */
export async function ethCall(to: string, data: string, from?: string): Promise<string> {
  const body = { to, data, ...(from ? { from } : {}) };
  if (await walletOnElysium()) {
    try {
      return (await withRetry(() => getProvider()!.request({ method: 'eth_call', params: [body, 'latest'] }))) as string;
    } catch (e) {
      if (!isRateLimit(e)) throw e;
      /* wallet's node is rate-limited too: fall back to our RPC */
    }
  }
  return (await rpc('eth_call', [body, 'latest'])) as string;
}

// ---- registry -------------------------------------------------------------
const addrCache = new Map<string, Promise<string>>();
function registryGet(name: 'lens' | 'router'): Promise<string> {
  if (!addrCache.has(name)) {
    const key = Array.from(new TextEncoder().encode(name))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .padEnd(64, '0');
    const p = ethCall(REGISTRY, SEL.get + key).then((res) => {
      const a = '0x' + words(res)[0].slice(24);
      if (/^0x0{40}$/.test(a) || a.toLowerCase() === REGISTRY) throw new Error(`Montra ${name} not set`);
      return a;
    });
    p.catch(() => addrCache.delete(name));
    addrCache.set(name, p);
  }
  return addrCache.get(name)!;
}

// ---- pools ----------------------------------------------------------------
export type Pool = { keyWords: string[]; quoteIsCurrency0: boolean };
const poolCache = new Map<string, Promise<Pool>>();

export function getPool(token: string): Promise<Pool> {
  const t = token.toLowerCase();
  if (!poolCache.has(t)) {
    const p = (async () => {
      const lens = await registryGet('lens');
      const res = await ethCall(lens, SEL.tokenView + word(t));
      const w = words(res);
      if (w.length < 10) throw new Error('Pool not found');
      const keyWords = w.slice(0, 5);
      const c0 = '0x' + keyWords[0].slice(24);
      const c1 = '0x' + keyWords[1].slice(24);
      if (c0 !== t && c1 !== t) throw new Error('Pool not found for this token');
      return { keyWords, quoteIsCurrency0: BigInt('0x' + w[9]) !== BigInt(0) };
    })();
    p.catch(() => poolCache.delete(t));
    poolCache.set(t, p);
  }
  return poolCache.get(t)!;
}

/** zeroForOne for a buy (spend quote, get token) or a sell. */
export const zeroForOne = (pool: Pool, buy: boolean) => (buy ? pool.quoteIsCurrency0 : !pool.quoteIsCurrency0);

export async function quoteExactIn(pool: Pool, buy: boolean, amountIn: bigint): Promise<bigint> {
  const router = await registryGet('router');
  const data = SEL.quoteExactIn + pool.keyWords.join('') + uint(zeroForOne(pool, buy) ? BigInt(1) : BigInt(0)) + uint(amountIn);
  const res = await ethCall(router, data);
  return BigInt('0x' + words(res)[0]);
}

export async function buildSwapTx(
  pool: Pool,
  buy: boolean,
  amountIn: bigint,
  minOut: bigint,
  recipient: string,
  nativeIn: boolean,
) {
  const router = await registryGet('router');
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 300);
  const data =
    SEL.swapExactIn +
    pool.keyWords.join('') +
    uint(zeroForOne(pool, buy) ? BigInt(1) : BigInt(0)) +
    uint(amountIn) +
    uint(minOut) +
    word(recipient) +
    uint(deadline);
  return { to: router, data, value: nativeIn ? '0x' + amountIn.toString(16) : '0x0' };
}

// ---- ERC-20 / balances ------------------------------------------------------
export async function balanceOf(token: string, owner: string): Promise<bigint> {
  if (token === ZERO) {
    const eth = getProvider();
    try {
      if (eth) {
        const id = ((await eth.request({ method: 'eth_chainId' })) as string).toLowerCase();
        if (id === '0x1863d') return BigInt((await eth.request({ method: 'eth_getBalance', params: [owner, 'latest'] })) as string);
      }
    } catch {
      /* use rpc */
    }
    return BigInt(await rpc('eth_getBalance', [owner, 'latest']));
  }
  const res = await ethCall(token, SEL.balanceOf + word(owner));
  return BigInt('0x' + (words(res)[0] ?? '0'));
}

export async function needsApproval(token: string, owner: string, amount: bigint): Promise<string | null> {
  if (token === ZERO) return null;
  const router = await registryGet('router');
  const res = await ethCall(token, SEL.allowance + word(owner) + word(router));
  return BigInt('0x' + (words(res)[0] ?? '0')) >= amount ? null : router;
}

export const approveData = (spender: string, amount: bigint) => SEL.approve + word(spender) + uint(amount);

/** Wait for a tx to be mined on Elysium; throws if it reverted. */
export async function waitForTx(hash: string, timeoutMs = 120_000) {
  const eth = getProvider();
  const started = Date.now();
  for (;;) {
    let receipt: any = null;
    try {
      receipt = eth
        ? await eth.request({ method: 'eth_getTransactionReceipt', params: [hash] })
        : await rpc('eth_getTransactionReceipt', [hash]);
    } catch {
      receipt = await rpc('eth_getTransactionReceipt', [hash]).catch(() => null);
    }
    if (receipt) {
      if (receipt.status !== '0x1') throw new Error('Transaction reverted.');
      return receipt;
    }
    if (Date.now() - started > timeoutMs) throw new Error('Transaction is taking long — check your wallet.');
    await new Promise((r) => setTimeout(r, 2000));
  }
}

// ---- token lists from Montra's API ----------------------------------------
export type MontraToken = {
  address: string;
  name: string;
  symbol: string;
  imageUrl?: string | null;
  priceUsd?: number | null;
  quote?: { address: string; symbol: string; decimals: number; native?: boolean; usd?: number | null } | null;
};

const pick = (j: any): MontraToken[] => {
  const arr = Array.isArray(j) ? j : j?.tokens ?? j?.results ?? j?.data ?? j?.items ?? [];
  return Array.isArray(arr) ? arr.filter((t: any) => t?.address && t?.symbol) : [];
};

export async function listMontra(sort = 'trending', page = 1, limit = 50): Promise<{ tokens: MontraToken[]; pages: number }> {
  const r = await fetch(`${API}/api/tokens?sort=${sort}&limit=${limit}&page=${page}`);
  if (!r.ok) throw new Error(String(r.status));
  const j = await r.json();
  return { tokens: pick(j), pages: j.pages ?? page };
}

export async function searchMontra(q: string): Promise<MontraToken[]> {
  const r = await fetch(`${API}/api/directory/search?q=${encodeURIComponent(q)}&limit=25`);
  if (!r.ok) throw new Error(String(r.status));
  return pick(await r.json());
}

/** "12.5" -> units with `decimals` (no floating point). */
export function toUnits(v: string, decimals: number): bigint | null {
  if (!/^\d*\.?\d*$/.test(v) || v === '' || v === '.') return null;
  const [i, f = ''] = v.split('.');
  const n = BigInt((i || '0') + f.padEnd(decimals, '0').slice(0, decimals));
  return n > BigInt(0) ? n : null;
}

export function fromUnits(n: bigint, decimals: number, maxFrac = 6): string {
  const s = n.toString().padStart(decimals + 1, '0');
  const i = s.slice(0, s.length - decimals);
  const f = s.slice(s.length - decimals).slice(0, maxFrac).replace(/0+$/, '');
  return Number(i).toLocaleString('en-US') + (f ? '.' + f : '');
}

// ---- quote-asset USD prices (HYPE, KNTQ, …) from Montra /api/config --------
export const KNTQ_ADDRESS = '0xe45a355d9e9cad2ad85f2d03e3ee3102a036acf0';
const PRICE_KEY = 'nereo-quote-prices-v1';
let priceMemo: { at: number; map: Record<string, number> } | null = null;
let pricePending: Promise<Record<string, number>> | null = null;

export function getQuotePrices(): Promise<Record<string, number>> {
  if (!priceMemo) {
    try {
      const s = sessionStorage.getItem(PRICE_KEY);
      if (s) priceMemo = JSON.parse(s);
    } catch {
      /* ignore */
    }
  }
  if (priceMemo && Date.now() - priceMemo.at < 5 * 60_000) return Promise.resolve(priceMemo.map);
  if (pricePending) return pricePending;
  pricePending = fetch(`${API}/api/config`)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((j) => {
      const map: Record<string, number> = {};
      for (const q of j?.quotes ?? []) {
        if (q?.address && typeof q.usd === 'number') map[String(q.address).toLowerCase()] = q.usd;
      }
      priceMemo = { at: Date.now(), map };
      try {
        sessionStorage.setItem(PRICE_KEY, JSON.stringify(priceMemo));
      } catch {
        /* ignore */
      }
      return map;
    })
    .finally(() => {
      pricePending = null;
    });
  return pricePending;
}
