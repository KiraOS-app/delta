import { useEffect, useState } from 'react';
import { BRIDGE_CHAINS } from './config';

/**
 * Chains for the bridge (both From and To), loaded from Relay's chains API so every EVM
 * network Relay supports shows up (with the right USDC address and decimals).
 * The short list in config.ts is used until the API answers, or if it fails.
 */
export type BridgeChain = {
  id: number;
  name: string;
  native: string;
  nativeDecimals: number;
  usdc: string | null;
  usdcDecimals: number;
  rpc?: string;
  explorer?: string;
  icon: string;
};

export const chainIcon = (id: number) => `https://assets.relay.link/icons/${id}/light.png`;

const PINNED = [99901, 999, 1, 42161, 8453, 10, 137, 56, 43114]; // shown first, in this order
const CACHE_KEY = 'nereo-relay-chains-v3';

const fallback: BridgeChain[] = BRIDGE_CHAINS.map((c) => ({
  id: c.id,
  name: c.name,
  native: c.native,
  nativeDecimals: 18,
  usdc: c.usdc,
  usdcDecimals: 6,
  icon: chainIcon(c.id),
}));

let memo: BridgeChain[] | null = null;
let pending: Promise<BridgeChain[]> | null = null;

function parse(j: any): BridgeChain[] {
  const list: BridgeChain[] = [];
  for (const c of j?.chains ?? []) {
    if (!c || c.disabled || (c.vmType && c.vmType !== 'evm')) continue;
    if (c.depositEnabled === false) continue;
    const tokens = [...(c.featuredTokens ?? []), ...(c.erc20Currencies ?? [])];
    const usdc = tokens.find((t: any) => t?.symbol === 'USDC' && t?.address);
    list.push({
      id: c.id,
      name: c.displayName ?? c.name,
      native: c.currency?.symbol ?? 'ETH',
      nativeDecimals: c.currency?.decimals ?? 18,
      usdc: usdc?.address ?? null,
      usdcDecimals: usdc?.decimals ?? 6,
      rpc: c.httpRpcUrl,
      explorer: c.explorerUrl,
      icon: c.iconUrl ?? chainIcon(c.id),
    });
  }
  const rank = (id: number) => {
    const i = PINNED.indexOf(id);
    return i === -1 ? PINNED.length : i;
  };
  return list.sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name));
}

function load(): Promise<BridgeChain[]> {
  if (memo) return Promise.resolve(memo);
  if (pending) return pending;
  pending = fetch('https://api.relay.link/chains')
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((j) => {
      const list = parse(j);
      if (!list.length) throw new Error('empty');
      memo = list;
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(list));
      } catch {
        /* ignore */
      }
      return list;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}

function cached(): BridgeChain[] | null {
  if (memo) return memo;
  try {
    const s = sessionStorage.getItem(CACHE_KEY);
    if (s) return (memo = JSON.parse(s));
  } catch {
    /* ignore */
  }
  return null;
}

export function useBridgeChains() {
  const [chains, setChains] = useState<BridgeChain[]>(() => cached() ?? fallback);
  useEffect(() => {
    let alive = true;
    load()
      .then((l) => alive && setChains(l))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return chains;
}

/** Block-explorer link for a transaction, using each chain's explorer from Relay. */
export async function explorerTx(chainId: number, hash: string): Promise<string | null> {
  try {
    const list = memo ?? cached() ?? (await load());
    const base = list.find((c) => c.id === chainId)?.explorer;
    return base ? `${base.replace(/\/$/, '')}/tx/${hash}` : null;
  } catch {
    return null;
  }
}
