import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';

/**
 * Every token trading on Montra (the Elysium launchpad), from the public
 * GeckoTerminal API. The Montra DEX id is looked up at runtime so nothing
 * breaks if GeckoTerminal renames it.
 */
const API = 'https://api.geckoterminal.com/api/v2';
const NETWORK = 'elysium';
const PAGES_PER_LOAD = 3; // 20 pools per page

type Row = {
  pool: string;
  symbol: string;
  name: string;
  price: number | null;
  change: number | null;
  volume: number | null;
  fdv: number | null;
};

const num = (v: unknown) => (v === null || v === undefined || v === '' ? null : Number(v));
const fmtPrice = (n: number) =>
  n >= 1
    ? `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
    : `$${n.toPrecision(3).replace(/\.?0+$/, '')}`;
const fmtBig = (n: number) =>
  n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(1)}K` : `$${n.toFixed(0)}`;

async function getJson(url: string) {
  const r = await fetch(url, { headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

async function findMontraDex(): Promise<string | null> {
  for (let page = 1; page <= 5; page++) {
    const j = await getJson(`${API}/networks/${NETWORK}/dexes?page=${page}`);
    const hit = (j.data ?? []).find((d: any) =>
      `${d.id} ${d.attributes?.name ?? ''}`.toLowerCase().includes('montra'),
    );
    if (hit) return hit.id;
    if (!j.data?.length) break;
  }
  return null;
}

function toRows(j: any): Row[] {
  const tokens = new Map<string, any>();
  for (const inc of j.included ?? []) if (inc.type === 'token') tokens.set(inc.id, inc.attributes);
  return (j.data ?? []).map((p: any) => {
    const a = p.attributes ?? {};
    const base = tokens.get(p.relationships?.base_token?.data?.id) ?? {};
    return {
      pool: a.address,
      symbol: base.symbol ?? a.name?.split(' / ')[0] ?? '?',
      name: base.name ?? a.name ?? '',
      price: num(a.base_token_price_usd),
      change: num(a.price_change_percentage?.h24),
      volume: num(a.volume_usd?.h24),
      fdv: num(a.fdv_usd) ?? num(a.market_cap_usd),
    };
  });
}

export default function MontraTokens() {
  const [dex, setDex] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [page, setPage] = useState(0);
  const [done, setDone] = useState(false);
  const [state, setState] = useState<'loading' | 'ok' | 'error' | 'notfound'>('loading');
  const [q, setQ] = useState('');

  const loadMore = useCallback(
    async (dexId: string, from: number) => {
      setState('loading');
      try {
        const out: Row[] = [];
        let last = from;
        for (let p = from + 1; p <= from + PAGES_PER_LOAD; p++) {
          const j = await getJson(
            `${API}/networks/${NETWORK}/dexes/${dexId}/pools?page=${p}&sort=h24_volume_usd_desc&include=base_token`,
          );
          const r = toRows(j);
          out.push(...r);
          last = p;
          if (r.length < 20) {
            setDone(true);
            break;
          }
        }
        setRows((prev) => {
          const seen = new Set(prev.map((x) => x.pool));
          return [...prev, ...out.filter((x) => !seen.has(x.pool))];
        });
        setPage(last);
        setState('ok');
      } catch {
        setState('error');
      }
    },
    [],
  );

  useEffect(() => {
    (async () => {
      try {
        const id = await findMontraDex();
        if (!id) return setState('notfound');
        setDex(id);
        await loadMore(id, 0);
      } catch {
        setState('error');
      }
    })();
  }, [loadMore]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? rows.filter((r) => r.symbol.toLowerCase().includes(s) || r.name.toLowerCase().includes(s)) : rows;
  }, [rows, q]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-2 pt-6">
        <div>
          <h2 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">Montra tokens</h2>
          <p className="mt-1 text-sm text-[#4A6585]">
            Every token launched on Montra, sorted by 24h volume
            {rows.length > 0 && ` · ${rows.length} loaded`}
          </p>
        </div>
        <label className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-sm sm:w-64">
          <Search className="w-4 h-4 text-[#4A6585]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search token"
            className="w-full min-w-0 bg-transparent text-[16px] sm:text-sm text-[#0B2A4A] outline-none placeholder:text-[#4A6585]/60"
          />
        </label>
      </div>

      <div className="rounded-[2rem] bg-white p-2 md:p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[#4A6585]">
              <th className="px-3 md:px-4 py-3 font-normal">Token</th>
              <th className="px-3 md:px-4 py-3 font-normal text-right">Price</th>
              <th className="px-3 md:px-4 py-3 font-normal text-right">24h</th>
              <th className="hidden sm:table-cell px-4 py-3 font-normal text-right">Volume</th>
              <th className="hidden md:table-cell px-4 py-3 font-normal text-right">FDV</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.pool} className="border-t border-[rgba(11,42,74,0.06)] hover:bg-[#EEF5FB]/60">
                <td className="px-3 md:px-4 py-3">
                  <a
                    href={`https://www.geckoterminal.com/${NETWORK}/pools/${r.pool}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1"
                  >
                    <span>
                      <span className="block text-[#0B2A4A] max-w-[9rem] truncate">{r.symbol}</span>
                      <span className="block text-xs text-[#4A6585] max-w-[9rem] truncate">{r.name}</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#4A6585] opacity-0 group-hover:opacity-100" />
                  </a>
                </td>
                <td className="px-3 md:px-4 py-3 text-right text-[#0B2A4A] whitespace-nowrap">
                  {r.price !== null ? fmtPrice(r.price) : '—'}
                </td>
                <td
                  className={`px-3 md:px-4 py-3 text-right whitespace-nowrap ${
                    r.change === null ? 'text-[#4A6585]' : r.change >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {r.change !== null ? `${r.change >= 0 ? '+' : ''}${r.change.toFixed(1)}%` : '—'}
                </td>
                <td className="hidden sm:table-cell px-4 py-3 text-right text-[#0B2A4A] whitespace-nowrap">
                  {r.volume !== null ? fmtBig(r.volume) : '—'}
                </td>
                <td className="hidden md:table-cell px-4 py-3 text-right text-[#0B2A4A] whitespace-nowrap">
                  {r.fdv !== null ? fmtBig(r.fdv) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {state === 'loading' && <p className="px-4 py-6 text-center text-sm text-[#4A6585]">Loading Montra tokens…</p>}
        {state === 'notfound' && (
          <p className="px-4 py-6 text-center text-sm text-[#4A6585]">Montra market data is not available right now.</p>
        )}
        {state === 'error' && (
          <div className="px-4 py-6 text-center text-sm text-[#4A6585]">
            Could not load Montra tokens.{' '}
            <button
              type="button"
              className="underline"
              onClick={() => (dex ? loadMore(dex, page) : window.location.reload())}
            >
              Try again
            </button>
          </div>
        )}
        {state === 'ok' && shown.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-[#4A6585]">No tokens match “{q}”.</p>
        )}
      </div>

      {dex && !done && state === 'ok' && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => loadMore(dex, page)}
            className="rounded-full bg-[#8EE8F0] px-6 py-3 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] transition-colors"
          >
            Load more
          </button>
        </div>
      )}
    </div>
  );
}
