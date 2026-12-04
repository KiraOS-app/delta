import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import TokenIcon from '../app/TokenIcon';
import { listMontra, type MontraToken } from '../app/montra';
import OfficialBadge from '../app/OfficialBadge';

/** Top 7 trending Elysium tokens (Montra), linking to their chart in the app. */
const price = (n: number) =>
  n >= 1 ? `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : `$${n.toLocaleString('en-US', { maximumSignificantDigits: 3 })}`;

export default function TrendingTokens() {
  const [tokens, setTokens] = useState<(MontraToken & { change24hPct?: number | null })[] | null>(null);

  useEffect(() => {
    let alive = true;
    listMontra('trending', 1, 7)
      .then((r) => alive && setTokens(r.tokens.slice(0, 7)))
      .catch(() => alive && setTokens([]));
    return () => {
      alive = false;
    };
  }, []);

  if (tokens && tokens.length === 0) return null;

  return (
    <div className="mb-10 md:mb-14">
      <div className="flex items-end justify-between gap-4 px-2 md:px-4 mb-4">
        <h2 className="text-xl md:text-2xl tracking-[-0.02em] text-[#0B2A4A]">Trending on Elysium</h2>
        <a href="/app/market" className="text-sm text-[#0E6BC2] hover:underline whitespace-nowrap">
          View market →
        </a>
      </div>
      <div className="flex lg:grid lg:grid-cols-7 gap-3 overflow-x-auto snap-x snap-mandatory px-2 md:px-4 pb-2 [scrollbar-width:none]">
        {(tokens ?? Array.from({ length: 7 }, () => null)).map((t, i) =>
          t ? (
            <motion.a
              key={t.address}
              href={`/app/token/${t.address.toLowerCase()}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="snap-start shrink-0 w-[9.5rem] lg:w-auto rounded-[1.5rem] bg-white p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_12px_40px_rgba(14,107,194,0.12)] transition-shadow"
            >
              <div className="flex items-center gap-2 min-w-0">
                <TokenIcon key={t.imageUrl ?? t.symbol} symbol={t.symbol} src={t.imageUrl} size="w-8 h-8" />
                <span className="text-[#0B2A4A] truncate">{t.symbol}</span>
                <OfficialBadge address={t.address} />
              </div>
              <p className="mt-3 text-[#0B2A4A] whitespace-nowrap">{typeof t.priceUsd === 'number' ? price(t.priceUsd) : '—'}</p>
              <p
                className={`text-sm ${
                  typeof t.change24hPct !== 'number' ? 'text-[#4A6585]' : t.change24hPct >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {typeof t.change24hPct === 'number' ? `${t.change24hPct >= 0 ? '+' : ''}${t.change24hPct.toFixed(1)}%` : '—'}
              </p>
            </motion.a>
          ) : (
            <div key={i} className="shrink-0 w-[9.5rem] lg:w-auto h-[7.5rem] rounded-[1.5rem] bg-white/60 animate-pulse" />
          ),
        )}
      </div>
    </div>
  );
}
