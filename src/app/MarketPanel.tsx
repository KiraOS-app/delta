import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { MARKET } from './config';

type Quote = { usd: number; usd_24h_change?: number; usd_24h_vol?: number };

const fmtPrice = (n: number) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: n < 1 ? 4 : 2 })}`;
const fmtBig = (n: number) =>
  n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : `$${n.toFixed(0)}`;

export default function MarketPanel({ onTrade }: { onTrade: () => void }) {
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [updated, setUpdated] = useState<Date | null>(null);

  const load = async () => {
    const ids = MARKET.map((m) => m.coingeckoId).filter(Boolean).join(',');
    if (!ids) return setState('ok');
    setState('loading');
    try {
      const r = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true`,
      );
      if (!r.ok) throw new Error(String(r.status));
      setQuotes(await r.json());
      setUpdated(new Date());
      setState('ok');
    } catch {
      setState('error');
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4 px-2 pb-2">
        <div>
          <h1 className="text-3xl md:text-4xl tracking-[-0.02em] text-[#0B2A4A]">Market</h1>
          <p className="mt-2 text-[#4A6585]">Prices for the tokens you use on NEREO.</p>
        </div>
        <button
          type="button"
          onClick={load}
          aria-label="Refresh prices"
          className="flex items-center justify-center w-11 h-11 rounded-full bg-white text-[#4A6585] shadow-sm hover:text-[#0B2A4A]"
        >
          <RefreshCw className={`w-4 h-4 ${state === 'loading' ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="rounded-[2rem] bg-white p-2 md:p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[#4A6585]">
              <th className="px-4 py-3 font-normal">Token</th>
              <th className="px-4 py-3 font-normal text-right">Price</th>
              <th className="px-4 py-3 font-normal text-right">24h</th>
              <th className="hidden sm:table-cell px-4 py-3 font-normal text-right">Volume 24h</th>
            </tr>
          </thead>
          <tbody>
            {MARKET.map((m) => {
              const q = m.coingeckoId ? quotes[m.coingeckoId] : undefined;
              const price = q?.usd ?? m.price;
              const ch = q?.usd_24h_change;
              return (
                <tr key={m.symbol} className="border-t border-[rgba(11,42,74,0.06)]">
                  <td className="px-4 py-4">
                    <span className="block text-[#0B2A4A]">{m.symbol}</span>
                    <span className="block text-xs text-[#4A6585]">{m.name}</span>
                  </td>
                  <td className="px-4 py-4 text-right text-[#0B2A4A] whitespace-nowrap">
                    {price !== undefined ? fmtPrice(price) : m.coingeckoId ? '…' : 'Not listed yet'}
                  </td>
                  <td
                    className={`px-4 py-4 text-right whitespace-nowrap ${
                      ch === undefined ? 'text-[#4A6585]' : ch >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {ch !== undefined ? `${ch >= 0 ? '+' : ''}${ch.toFixed(2)}%` : '—'}
                  </td>
                  <td className="hidden sm:table-cell px-4 py-4 text-right text-[#0B2A4A] whitespace-nowrap">
                    {q?.usd_24h_vol ? fmtBig(q.usd_24h_vol) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-2 text-xs text-[#4A6585]">
        <span>
          {state === 'error'
            ? 'Could not load live prices. Try refresh.'
            : updated
              ? `USDC and HYPE from CoinGecko · updated ${updated.toLocaleTimeString()}`
              : 'Loading live prices…'}
        </span>
        <button
          type="button"
          onClick={onTrade}
          className="rounded-full bg-[#8EE8F0] px-5 py-2.5 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] transition-colors"
        >
          Swap to nUSD
        </button>
      </div>
    </div>
  );
}
