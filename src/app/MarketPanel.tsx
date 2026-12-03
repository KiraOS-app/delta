import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';

/**
 * Market = every token on Montra (Elysium launchpad), straight from Montra's
 * public API (read-only, no key, open to any origin).
 * Docs: https://montramarkets.xyz/docs/api
 */
const API = 'https://api.montramarkets.xyz';
const LIMIT = 50;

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

const pickList = (j: any): Token[] => {
  const arr = Array.isArray(j) ? j : j?.tokens ?? j?.results ?? j?.data ?? j?.items ?? [];
  return Array.isArray(arr) ? arr.filter((t: any) => t && t.address && t.symbol) : [];
};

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

export default function MarketPanel() {
  const [sort, setSort] = useState<Sort>('trending');
  const [tokens, setTokens] = useState<Token[]>([]);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState<number | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [q, setQ] = useState('');
  const [found, setFound] = useState<Token[] | null>(null);
  const reqId = useRef(0);

  const load = useCallback(async (s: Sort, p: number, append: boolean) => {
    const id = ++reqId.current;
    setState('loading');
    try {
      const r = await fetch(`${API}/api/tokens?sort=${s}&limit=${LIMIT}&page=${p}`);
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      if (id !== reqId.current) return;
      const list = pickList(j);
      setTokens((prev) => {
        if (!append) return list;
        const seen = new Set(prev.map((t) => t.address));
        return [...prev, ...list.filter((t) => !seen.has(t.address))];
      });
      setPage(j.page ?? p);
      setPages(j.pages ?? p);
      setTotal(typeof j.total === 'number' ? j.total : null);
      setState('ok');
    } catch {
      if (id === reqId.current) setState('error');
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

  const rows = useMemo(() => found ?? tokens, [found, tokens]);
  const searching = found !== null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-2 pb-1">
        <div>
          <h1 className="text-3xl md:text-4xl tracking-[-0.02em] text-[#0B2A4A]">Market</h1>
          <p className="mt-2 text-[#4A6585]">
            Every token on Montra{total !== null ? ` · ${total.toLocaleString('en-US')} tokens` : ''}
          </p>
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
            onClick={() => load(sort, 1, false)}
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
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[#4A6585]">
              <th className="px-3 md:px-4 py-3 font-normal">Token</th>
              <th className="px-3 md:px-4 py-3 font-normal text-right">Price</th>
              <th className="px-3 md:px-4 py-3 font-normal text-right">24h</th>
              <th className="hidden sm:table-cell px-4 py-3 font-normal text-right">Volume</th>
              <th className="hidden md:table-cell px-4 py-3 font-normal text-right">Mkt cap</th>
              <th className="hidden lg:table-cell px-4 py-3 font-normal text-right">Holders</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => {
              const ch = t.change24hPct;
              return (
                <tr key={t.address} className="border-t border-[rgba(11,42,74,0.06)]">
                  <td className="px-3 md:px-4 py-3">
                    <div className="flex items-center gap-3">
                      <TokenIcon t={t} />
                      <div className="min-w-0">
                        <span className="flex items-center gap-1.5 text-[#0B2A4A]">
                          <span className="truncate max-w-[7rem] sm:max-w-[10rem]">{t.symbol}</span>
                          {t.graduation?.stage === 'graduated' && (
                            <span className="rounded-full bg-[#8EE8F0]/40 px-1.5 py-0.5 text-[10px] text-[#0B2A4A]">
                              Graduated
                            </span>
                          )}
                        </span>
                        <span className="block text-xs text-[#4A6585] truncate max-w-[7rem] sm:max-w-[12rem]">
                          {t.name}
                          {t.quote?.symbol ? ` · ${t.quote.symbol}` : ''}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 md:px-4 py-3 text-right text-[#0B2A4A] whitespace-nowrap">
                    {typeof t.priceUsd === 'number' ? fmtPrice(t.priceUsd) : '—'}
                  </td>
                  <td
                    className={`px-3 md:px-4 py-3 text-right whitespace-nowrap ${
                      typeof ch !== 'number' ? 'text-[#4A6585]' : ch >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {typeof ch === 'number' ? `${ch >= 0 ? '+' : ''}${ch.toFixed(1)}%` : '—'}
                  </td>
                  <td className="hidden sm:table-cell px-4 py-3 text-right text-[#0B2A4A] whitespace-nowrap">
                    {typeof t.volume24hUsd === 'number' ? fmtBig(t.volume24hUsd) : '—'}
                  </td>
                  <td className="hidden md:table-cell px-4 py-3 text-right text-[#0B2A4A] whitespace-nowrap">
                    {typeof t.marketCapUsd === 'number' ? fmtBig(t.marketCapUsd) : '—'}
                  </td>
                  <td className="hidden lg:table-cell px-4 py-3 text-right text-[#0B2A4A] whitespace-nowrap">
                    {typeof t.holders === 'number' ? t.holders.toLocaleString('en-US') : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {state === 'loading' && rows.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-[#4A6585]">Loading Montra tokens…</p>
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
