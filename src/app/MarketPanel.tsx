import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import OfficialBadge from './OfficialBadge';

/**
 * Market = every token on Montra (Elysium launchpad), straight from Montra's
 * public API (read-only, no key, open to any origin).
 * Docs: https://montramarkets.xyz/docs/api
 */
const API = 'https://api.montramarkets.xyz';
const LIMIT = 20;
const FRESH_MS = 0; // always revalidate; cached list only bridges the wait

const SORTS = [
  { id: 'trending', label: 'Trending' },
  { id: 'new', label: 'New' },
  { id: 'mcap', label: 'Market cap' },
  { id: 'volume', label: 'Volume' },
  { id: 'holders', label: 'Holders' },
] as const;
type Sort = (typeof SORTS)[number]['id'];

type Token = {
  address: string;
  name: string;
  symbol: string;
  imageUrl?: string | null;
  priceUsd?: number | null;
  marketCapUsd?: number | null;
  volume24hUsd?: number | null;
  change24hPct?: number | null;
  holders?: number | null;
  launchedAt?: number | null;
  quote?: { symbol?: string } | null;
  graduation?: { stage?: string } | null;
};

const fmtPrice = (n: number) => {
  if (n >= 1) return `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  if (n === 0) return '$0';
  return `$${n.toLocaleString('en-US', { maximumSignificantDigits: 3 })}`;
};
const fmtBig = (n: number) =>
  n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(1)}K` : `$${n.toFixed(0)}`;

type Page = { tokens: Token[]; page: number; pages: number; at: number };
const cache = new Map<string, Page>();
// v2: page size changed to 20
const inflight = new Map<string, Promise<Page>>();
const CACHE_KEY = 'nereo-market-v2';
try {
  const saved = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? '{}') as Record<string, Page>;
  for (const [k, v] of Object.entries(saved)) cache.set(k, v);
} catch {
  /* storage unavailable */
}
const persist = () => {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(cache)));
  } catch {
    /* ignore */
  }
};

/** Fetch one page of Montra tokens; shared by prefetch and the panel, deduped. */
export function fetchMontraPage(sort: string, page = 1): Promise<Page> {
  const key = `${sort}:${page}`;
  const running = inflight.get(key);
  if (running) return running;
  const p = fetch(`${API}/api/tokens?sort=${sort}&limit=${LIMIT}&page=${page}`)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    })
    .then((j) => {
      const out: Page = { tokens: pickList(j), page: j.page ?? page, pages: j.pages ?? page, at: Date.now() };
      if (page === 1) {
        cache.set(sort, out);
        persist();
      }
      return out;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

/** Warm the default list as soon as /app opens. */
export function prefetchMarket() {
  const c = cache.get('trending');
  if (!c || Date.now() - c.at > FRESH_MS) fetchMontraPage('trending').catch(() => {});
}

function pickList(j: any): Token[] {
  const arr = Array.isArray(j) ? j : j?.tokens ?? j?.results ?? j?.data ?? j?.items ?? [];
  return Array.isArray(arr) ? arr.filter((t: any) => t && t.address && t.symbol) : [];
}

function TokenIcon({ t }: { t: Token }) {
  const [broken, setBroken] = useState(false);
  if (t.imageUrl && !broken)
    return (
      <img
        src={t.imageUrl}
        alt=""
        loading="lazy"
        onError={() => setBroken(true)}
        className="w-8 h-8 rounded-full object-cover bg-[#EEF5FB] shrink-0"
      />
    );
  return (
    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#EEF5FB] text-xs text-[#4A6585] shrink-0">
      {t.symbol.slice(0, 2).toUpperCase()}
    </span>
  );
}

export default function MarketPanel({ onOpen }: { onOpen?: (address: string) => void }) {
  const [sort, setSort] = useState<Sort>('trending');
  const initial = cache.get('trending');
  const [tokens, setTokens] = useState<Token[]>(initial?.tokens ?? []);
  const [page, setPage] = useState(initial?.page ?? 0);
  const [pages, setPages] = useState(initial?.pages ?? 1);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>(initial ? 'ok' : 'loading');
  const [q, setQ] = useState('');
  const [found, setFound] = useState<Token[] | null>(null);
  const reqId = useRef(0);

  const load = useCallback(async (s: Sort, p: number, append: boolean, force = false) => {
    const id = ++reqId.current;
    // show cached first page instantly, refresh in the background if stale
    const cached = !append ? cache.get(s) : undefined;
    if (cached) {
      setTokens(cached.tokens);
      setPage(cached.page);
      setPages(cached.pages);
      setState('ok');
      if (!force && Date.now() - cached.at < FRESH_MS) return;
    } else {
      setState('loading');
      if (!append) setTokens([]);
    }
    try {
      const res = await fetchMontraPage(s, p);
      if (id !== reqId.current) return;
      setTokens((prev) => {
        if (!append) return res.tokens;
        const seen = new Set(prev.map((t) => t.address));
        return [...prev, ...res.tokens.filter((t) => !seen.has(t.address))];
      });
      setPage(res.page);
      setPages(res.pages);
      setState('ok');
    } catch {
      if (id === reqId.current && !cached) setState('error');
    }
  }, []);

  useEffect(() => {
    load(sort, 1, false);
  }, [sort, load]);

  // Name / symbol search across all Montra tokens (debounced)
  useEffect(() => {
    const s = q.trim();
    if (s.length < 2) {
      setFound(null);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`${API}/api/directory/search?q=${encodeURIComponent(s)}&limit=25`);
        if (!r.ok) throw new Error();
        setFound(pickList(await r.json()));
      } catch {
        const low = s.toLowerCase();
        setFound(tokens.filter((x) => x.symbol.toLowerCase().includes(low) || x.name.toLowerCase().includes(low)));
      }
    }, 350);
    return () => clearTimeout(t);
  }, [q, tokens]);

  // Montra ranks mcap/volume in each token's own quote asset (HYPE, KNTQ, …),
  // so re-rank by the USD numbers shown in the table.
  const ordered = useMemo(() => {
    const by = (f: (t: Token) => number | null | undefined) =>
      [...tokens].sort((a, b) => (f(b) ?? -Infinity) - (f(a) ?? -Infinity));
    if (sort === 'mcap') return by((t) => t.marketCapUsd);
    if (sort === 'volume') return by((t) => t.volume24hUsd);
    if (sort === 'holders') return by((t) => t.holders);
    if (sort === 'new') return by((t) => t.launchedAt);
    return tokens; // trending: Montra's own order
  }, [tokens, sort]);

  const rows = useMemo(() => found ?? ordered, [found, ordered]);
  const searching = found !== null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-2 pb-1">
        <div>
          <h1 className="text-3xl md:text-4xl tracking-[-0.02em] text-[#0B2A4A]">Market</h1>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex flex-1 sm:w-60 items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-sm">
            <Search className="w-4 h-4 text-[#4A6585] shrink-0" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name or symbol"
              className="w-full min-w-0 bg-transparent text-[16px] sm:text-sm text-[#0B2A4A] outline-none placeholder:text-[#4A6585]/60"
            />
          </label>
          <button
            type="button"
            onClick={() => load(sort, 1, false, true)}
            aria-label="Refresh"
            className="flex items-center justify-center w-11 h-11 rounded-full bg-white text-[#4A6585] shadow-sm hover:text-[#0B2A4A] shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${state === 'loading' ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {!searching && (
        <div className="flex gap-1 overflow-x-auto px-1 [scrollbar-width:none]">
          {SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSort(s.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm transition-colors ${
                sort === s.id ? 'bg-[#8EE8F0] text-[#0B2A4A]' : 'bg-white text-[#4A6585] hover:text-[#0B2A4A]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      <div className="rounded-[2rem] bg-white p-2 md:p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        {/* Grid rows instead of a table so nothing gets cut on phones */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_7rem_5rem_6rem] md:grid-cols-[minmax(0,1fr)_7rem_5rem_6rem_6rem] lg:grid-cols-[minmax(0,1fr)_7rem_5rem_6rem_6rem_5rem] items-center gap-x-3 text-sm">
          <div className="contents text-[#4A6585]">
            <span className="px-3 md:px-4 py-3">Token</span>
            <span className="px-3 md:px-4 py-3 text-right sm:hidden">Price / 24h</span>
            <span className="hidden sm:block py-3 text-right">Price</span>
            <span className="hidden sm:block py-3 text-right">24h</span>
            <span className="hidden sm:block py-3 pr-4 md:pr-0 text-right">Volume</span>
            <span className="hidden md:block py-3 pr-4 lg:pr-0 text-right">Mkt cap</span>
            <span className="hidden lg:block py-3 pr-4 text-right">Holders</span>
          </div>
          {rows.map((t) => {
            const ch = t.change24hPct;
            const chCls = typeof ch !== 'number' ? 'text-[#4A6585]' : ch >= 0 ? 'text-emerald-600' : 'text-rose-600';
            const chTxt = typeof ch === 'number' ? `${ch >= 0 ? '+' : ''}${ch.toFixed(1)}%` : '—';
            const price = typeof t.priceUsd === 'number' ? fmtPrice(t.priceUsd) : '—';
            return (
              <div
                key={t.address}
                className="contents [&>*]:cursor-pointer"
                role="link"
                tabIndex={0}
                onClick={() => onOpen?.(t.address)}
                onKeyDown={(e) => e.key === 'Enter' && onOpen?.(t.address)}
              >
                <div className="flex items-center gap-3 min-w-0 px-3 md:px-4 py-3 border-t border-[rgba(11,42,74,0.06)]">
                  <TokenIcon t={t} />
                  <div className="min-w-0">
                    <span className="flex items-center gap-1.5 text-[#0B2A4A] min-w-0">
                      <span className="truncate">{t.symbol}</span>
                      <OfficialBadge address={t.address} />
                      {t.graduation?.stage === 'graduated' && (
                        <span className="shrink-0 rounded-full bg-[#8EE8F0]/40 px-1.5 py-0.5 text-[10px] text-[#0B2A4A]">
                          Graduated
                        </span>
                      )}
                    </span>
                    <span className="block text-xs text-[#4A6585] truncate">
                      {t.name}
                      {t.quote?.symbol ? ` · ${t.quote.symbol}` : ''}
                    </span>
                  </div>
                </div>
                {/* phone: price over change */}
                <div className="sm:hidden px-3 py-3 text-right whitespace-nowrap self-stretch flex flex-col justify-center border-t border-[rgba(11,42,74,0.06)]">
                  <span className="text-[#0B2A4A]">{price}</span>
                  <span className={`text-xs ${chCls}`}>{chTxt}</span>
                </div>
                <span className="hidden sm:flex self-stretch items-center justify-end py-3 text-[#0B2A4A] whitespace-nowrap border-t border-[rgba(11,42,74,0.06)]">{price}</span>
                <span className={`hidden sm:flex self-stretch items-center justify-end py-3 whitespace-nowrap border-t border-[rgba(11,42,74,0.06)] ${chCls}`}>{chTxt}</span>
                <span className="hidden sm:flex self-stretch items-center justify-end py-3 pr-4 md:pr-0 text-[#0B2A4A] whitespace-nowrap border-t border-[rgba(11,42,74,0.06)]">
                  {typeof t.volume24hUsd === 'number' ? fmtBig(t.volume24hUsd) : '—'}
                </span>
                <span className="hidden md:flex self-stretch items-center justify-end py-3 pr-4 lg:pr-0 text-[#0B2A4A] whitespace-nowrap border-t border-[rgba(11,42,74,0.06)]">
                  {typeof t.marketCapUsd === 'number' ? fmtBig(t.marketCapUsd) : '—'}
                </span>
                <span className="hidden lg:flex self-stretch items-center justify-end py-3 pr-4 text-[#0B2A4A] whitespace-nowrap border-t border-[rgba(11,42,74,0.06)]">
                  {typeof t.holders === 'number' ? t.holders.toLocaleString('en-US') : '—'}
                </span>
              </div>
            );
          })}
        </div>

        {state === 'loading' && rows.length === 0 && (
          <div className="divide-y divide-[rgba(11,42,74,0.06)]">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-3 md:px-4 py-3 animate-pulse">
                <span className="w-8 h-8 rounded-full bg-[#EEF5FB]" />
                <span className="flex-1 space-y-1.5">
                  <span className="block h-3 w-20 rounded bg-[#EEF5FB]" />
                  <span className="block h-2.5 w-32 rounded bg-[#EEF5FB]" />
                </span>
                <span className="h-3 w-16 rounded bg-[#EEF5FB]" />
                <span className="h-3 w-12 rounded bg-[#EEF5FB]" />
              </div>
            ))}
          </div>
        )}
        {state === 'error' && (
          <p className="px-4 py-8 text-center text-sm text-[#4A6585]">
            Could not reach Montra.{' '}
            <button type="button" className="underline" onClick={() => load(sort, 1, false)}>
              Try again
            </button>
          </p>
        )}
        {searching && rows.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-[#4A6585]">No Montra token matches “{q.trim()}”.</p>
        )}
      </div>

      {!searching && state !== 'error' && page < pages && (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={state === 'loading'}
            onClick={() => load(sort, page + 1, true)}
            className="rounded-full bg-[#8EE8F0] px-6 py-3 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] disabled:opacity-60 transition-colors"
          >
            {state === 'loading' ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
}
