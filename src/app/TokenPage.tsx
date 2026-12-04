import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import TokenIcon from './TokenIcon';
import OfficialBadge from './OfficialBadge';

/**
 * /app/token/{address} — chart and stats for one Montra token, all from
 * Montra's public API:
 *   GET /api/tokens/{token}                      card + stats
 *   GET /api/tokens/{token}/candles?interval=…   price history (oldest first)
 *   GET /api/tokens/{token}/trades?limit=…       latest trades (newest first)
 */
const API = 'https://api.montramarkets.xyz';

const RANGES = [
  { id: '1H', interval: '1m', limit: 60 },
  { id: '1D', interval: '15m', limit: 96 },
  { id: '1W', interval: '1h', limit: 168 },
  { id: '1M', interval: '4h', limit: 180 },
  { id: 'ALL', interval: '1d', limit: 2000 },
] as const;
type RangeId = (typeof RANGES)[number]['id'];

type Card = {
  address: string;
  name: string;
  symbol: string;
  imageUrl?: string | null;
  priceUsd?: number | null;
  change24hPct?: number | null;
  marketCapUsd?: number | null;
  volume24hUsd?: number | null;
  holders?: number | null;
  swaps?: number | null;
  launchedAt?: number | null;
  quote?: { symbol?: string; usd?: number | null; decimals?: number } | null;
  graduation?: { stage?: string; progressBps?: number } | null;
};
type Point = { t: number; p: number };
type Trade = { id: string; t: number; isBuy: boolean; quoteAmount: string; tokenAmount: string; txHash?: string };

const usd = (n: number) => {
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  if (n >= 1) return `$${n.toFixed(2)}`;
  if (n === 0) return '$0';
  return `$${n.toLocaleString('en-US', { maximumSignificantDigits: 3 })}`;
};
const ago = (t: number) => {
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  return s < 60 ? `${s}s` : s < 3600 ? `${Math.round(s / 60)}m` : s < 86400 ? `${Math.round(s / 3600)}h` : `${Math.round(s / 86400)}d`;
};
const fromRaw = (raw: string, decimals = 18) => Number(raw) / 10 ** decimals;

function Chart({ points, up }: { points: Point[]; up: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);
  const [hover, setHover] = useState<number | null>(null);
  const H = 260;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (points.length < 2)
    return (
      <div ref={ref} className="flex items-center justify-center h-[260px] text-sm text-[#4A6585]">
        Not enough trades in this range yet.
      </div>
    );

  const min = Math.min(...points.map((p) => p.p));
  const max = Math.max(...points.map((p) => p.p));
  const t0 = points[0].t;
  const t1 = points[points.length - 1].t;
  const pad = 8;
  const x = (t: number) => ((t - t0) / Math.max(1, t1 - t0)) * (w - 2) + 1;
  const y = (p: number) => pad + (1 - (p - min) / Math.max(1e-30, max - min)) * (H - pad * 2);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.p).toFixed(1)}`).join('');
  const area = `${line}L${x(t1).toFixed(1)},${H}L${x(t0).toFixed(1)},${H}Z`;
  const color = up ? '#0E9F6E' : '#E11D48';
  const hp = hover !== null ? points[hover] : null;

  return (
    <div
      ref={ref}
      className="relative h-[260px] select-none touch-pan-y"
      onPointerMove={(e) => {
        const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        const tx = t0 + ((e.clientX - r.left) / r.width) * (t1 - t0);
        let best = 0;
        for (let i = 1; i < points.length; i++) if (Math.abs(points[i].t - tx) < Math.abs(points[best].t - tx)) best = i;
        setHover(best);
      }}
      onPointerLeave={() => setHover(null)}
    >
      <svg width={w} height={H} className="absolute inset-0">
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.18" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#fill)" />
        <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        {hp && (
          <>
            <line x1={x(hp.t)} x2={x(hp.t)} y1={0} y2={H} stroke="#0B2A4A" strokeOpacity="0.15" />
            <circle cx={x(hp.t)} cy={y(hp.p)} r="4" fill={color} stroke="#fff" strokeWidth="2" />
          </>
        )}
      </svg>
      {hp && (
        <div
          className="absolute top-2 rounded-xl bg-white/95 px-3 py-1.5 text-xs shadow-sm pointer-events-none whitespace-nowrap"
          style={{ left: Math.min(Math.max(x(hp.t) - 60, 0), w - 130) }}
        >
          <span className="text-[#0B2A4A]">{usd(hp.p)}</span>
          <span className="ml-2 text-[#4A6585]">{new Date(hp.t).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      )}
    </div>
  );
}

export default function TokenPage({
  address,
  onBack,
  onTrade,
}: {
  address: string;
  onBack: () => void;
  onTrade: (side: 'buy' | 'sell') => void;
}) {
  const [card, setCard] = useState<Card | null>(null);
  const [range, setRange] = useState<RangeId>('1D');
  const [points, setPoints] = useState<Point[] | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`${API}/api/tokens/${address}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => alive && setCard((j.token ?? j.card ?? j) as Card))
      .catch(() => alive && setErr(true));
    const loadTrades = () =>
      fetch(`${API}/api/tokens/${address}/trades?limit=20`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((j) => alive && setTrades(Array.isArray(j.trades) ? j.trades : []))
        .catch(() => {});
    loadTrades();
    const t = setInterval(loadTrades, 15_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [address]);

  useEffect(() => {
    let alive = true;
    setPoints(null);
    const r = RANGES.find((x) => x.id === range)!;
    fetch(`${API}/api/tokens/${address}/candles?interval=${r.interval}&limit=${r.limit}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((j) => {
        const rows: any[] = Array.isArray(j) ? j : j.candles ?? j.data ?? [];
        const pts = rows
          .map((c) => {
            const close = Number(c.close);
            const qUsd = c.quoteUsd !== undefined && c.quoteUsd !== null ? Number(c.quoteUsd) : card?.quote?.usd ?? 1;
            return { t: Number(c.t), p: close * qUsd };
          })
          .filter((p) => Number.isFinite(p.p) && p.p > 0);
        if (alive) setPoints(pts);
      })
      .catch(() => alive && setPoints([]));
    return () => {
      alive = false;
    };
    // card.quote.usd only matters if candles lack quoteUsd
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address, range]);

  const change = useMemo(() => {
    if (!points || points.length < 2) return card?.change24hPct ?? null;
    return ((points[points.length - 1].p - points[0].p) / points[0].p) * 100;
  }, [points, card]);
  const up = (change ?? 0) >= 0;
  const qDec = card?.quote?.decimals ?? 18;

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="flex items-center gap-2 px-2 text-sm text-[#4A6585] hover:text-[#0B2A4A]">
        <ArrowLeft className="w-4 h-4" /> Market
      </button>

      <div className="rounded-[2rem] bg-white p-4 md:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        {err && !card ? (
          <p className="py-10 text-center text-sm text-[#4A6585]">Could not load this token from Montra.</p>
        ) : !card ? (
          <p className="py-10 text-center text-sm text-[#4A6585]">
            <Loader2 className="inline w-4 h-4 mr-2 animate-spin" />
            Loading…
          </p>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <TokenIcon key={card.imageUrl ?? card.symbol} symbol={card.symbol} src={card.imageUrl} size="w-11 h-11" />
                <div className="min-w-0">
                  <h1 className="flex items-center gap-1.5 text-xl text-[#0B2A4A] min-w-0"><span className="truncate">{card.symbol}</span><OfficialBadge address={card.address} className="w-5 h-5" /></h1>
                  <p className="text-sm text-[#4A6585] truncate">
                    {card.name}
                    {card.quote?.symbol ? ` · ${card.quote.symbol} pair` : ''}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl text-[#0B2A4A]">{typeof card.priceUsd === 'number' ? usd(card.priceUsd) : '—'}</p>
                <p className={`text-sm ${change === null ? 'text-[#4A6585]' : up ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {change === null ? '—' : `${up ? '+' : ''}${change.toFixed(2)}%`} <span className="text-[#4A6585]">{range}</span>
                </p>
              </div>
            </div>

            <div className="mt-4 -mx-1">
              {points === null ? (
                <div className="flex items-center justify-center h-[260px]">
                  <Loader2 className="w-5 h-5 animate-spin text-[#4A6585]" />
                </div>
              ) : (
                <Chart points={points} up={up} />
              )}
            </div>

            <div className="mt-3 flex gap-1 rounded-full bg-[#EEF5FB] p-1 w-fit">
              {RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRange(r.id)}
                  className={`rounded-full px-3 py-1.5 text-sm ${range === r.id ? 'bg-white text-[#0B2A4A] shadow-sm' : 'text-[#4A6585]'}`}
                >
                  {r.id}
                </button>
              ))}
            </div>

            <dl className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                ['Market cap', typeof card.marketCapUsd === 'number' ? usd(card.marketCapUsd) : '—'],
                ['Volume 24h', typeof card.volume24hUsd === 'number' ? usd(card.volume24hUsd) : '—'],
                ['Holders', typeof card.holders === 'number' ? card.holders.toLocaleString('en-US') : '—'],
                [
                  card.graduation?.stage === 'graduated' ? 'Status' : 'Graduation',
                  card.graduation?.stage === 'graduated'
                    ? 'Graduated'
                    : typeof card.graduation?.progressBps === 'number'
                      ? `${(card.graduation.progressBps / 100).toFixed(1)}%`
                      : '—',
                ],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-[#EEF5FB] px-4 py-3">
                  <dt className="text-xs text-[#4A6585]">{k}</dt>
                  <dd className="mt-1 text-[#0B2A4A] whitespace-nowrap">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => onTrade('buy')} className="rounded-full bg-[#8EE8F0] py-3.5 text-[#0B2A4A] hover:bg-[#6FDCE8] transition-colors">
                Buy {card.symbol}
              </button>
              <button type="button" onClick={() => onTrade('sell')} className="rounded-full bg-[#EEF5FB] py-3.5 text-[#0B2A4A] hover:bg-[#E3EEF8] transition-colors">
                Sell {card.symbol}
              </button>
            </div>
          </>
        )}
      </div>

      {trades.length > 0 && (
        <div className="rounded-[2rem] bg-white p-2 md:p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h2 className="px-3 pt-2 pb-1 text-[#0B2A4A]">Recent trades</h2>
          <ul className="text-sm">
            {trades.map((t) => (
              <li key={t.id ?? t.txHash} className="flex items-center justify-between gap-3 px-3 py-2.5 border-t border-[rgba(11,42,74,0.06)] first:border-t-0">
                <span className={`w-10 shrink-0 ${t.isBuy ? 'text-emerald-600' : 'text-rose-600'}`}>{t.isBuy ? 'Buy' : 'Sell'}</span>
                <span className="flex-1 min-w-0 truncate text-[#0B2A4A]">
                  {fromRaw(t.tokenAmount).toLocaleString('en-US', { maximumFractionDigits: 0 })} {card?.symbol}
                </span>
                <span className="text-[#0B2A4A] whitespace-nowrap">
                  {fromRaw(t.quoteAmount, qDec).toLocaleString('en-US', { maximumSignificantDigits: 4 })} {card?.quote?.symbol ?? ''}
                </span>
                <span className="w-9 shrink-0 text-right text-[#4A6585]">{ago(Number(t.t))}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
