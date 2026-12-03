import { useEffect, useState } from 'react';

/**
 * Token icons. nUSD/NEREO ship with the site; USDC and HYPE load standard icons;
 * KNTQ (Kinetiq) is looked up once from Relay's token list (HyperEVM listing).
 * Anything missing falls back to a coloured initial badge.
 */
const ICONS: Record<string, string> = {
  nUSD: '/tokens/nusd.png',
  NEREO: '/tokens/nro.png',
  HYPE: 'https://assets.relay.link/icons/999/light.png', // Hyperliquid mark, from Relay's chain icons
  USDC: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48/logo.png',
};

// Tokens whose official logo is resolved at runtime: symbol -> (chainId, address)
const REMOTE: Record<string, { chainId: number; address: string }> = {
  KNTQ: { chainId: 999, address: '0x000000000000780555bd0bca3791f89f9542c2d6' }, // Kinetiq on HyperEVM
};
const remoteCache = new Map<string, Promise<string | null>>();

function lookupLogo(symbol: string): Promise<string | null> {
  const r = REMOTE[symbol];
  if (!r) return Promise.resolve(null);
  if (!remoteCache.has(symbol)) {
    const key = `nereo-logo-${symbol}`;
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(key);
    } catch {
      /* ignore */
    }
    const p = saved
      ? Promise.resolve(saved)
      : fetch('https://api.relay.link/currencies/v2', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ chainIds: [r.chainId], term: r.address, limit: 5 }),
        })
          .then((res) => (res.ok ? res.json() : Promise.reject()))
          .then((j) => {
            const flat: any[] = (Array.isArray(j) ? j : j?.currencies ?? []).flat(2);
            const hit = flat.find((c) => String(c?.address).toLowerCase() === r.address) ?? flat[0];
            const url: string | null = hit?.metadata?.logoURI ?? hit?.logoURI ?? null;
            if (url) {
              try {
                sessionStorage.setItem(key, url);
              } catch {
                /* ignore */
              }
            }
            return url;
          })
          .catch(() => null);
    remoteCache.set(symbol, p);
  }
  return remoteCache.get(symbol)!;
}

const FALLBACK: Record<string, { bg: string; label: string }> = {
  nUSD: { bg: 'bg-linear-to-br from-[#0E6BC2] to-[#3FC6EA]', label: 'n$' },
  USDC: { bg: 'bg-[#2775CA]', label: '$' },
  NEREO: { bg: 'bg-[#D4A64A]', label: 'N' },
  HYPE: { bg: 'bg-[#0B2A4A]', label: 'H' },
  KNTQ: { bg: 'bg-[#0B2A4A]', label: 'K' },
};

export default function TokenIcon({
  symbol,
  size = 'w-7 h-7',
  src: custom,
}: {
  symbol: string;
  size?: string;
  src?: string | null;
}) {
  const [broken, setBroken] = useState(false);
  const [remote, setRemote] = useState<string | null>(null);

  useEffect(() => {
    if (custom || ICONS[symbol] || !REMOTE[symbol]) return;
    let alive = true;
    lookupLogo(symbol).then((u) => alive && setRemote(u));
    return () => {
      alive = false;
    };
  }, [symbol, custom]);

  const src = custom || ICONS[symbol] || remote;
  if (src && !broken) {
    return (
      <img
        src={src}
        alt=""
        onError={() => setBroken(true)}
        className={`${size} rounded-full object-cover shrink-0 bg-white`}
      />
    );
  }
  const f = FALLBACK[symbol] ?? { bg: 'bg-[#4A6585]', label: symbol.slice(0, 1) };
  return (
    <span className={`flex items-center justify-center ${size} rounded-full text-[10px] text-white shrink-0 ${f.bg}`}>
      {f.label}
    </span>
  );
}
