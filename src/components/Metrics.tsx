import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { nusdStats, type NusdStats } from '../app/nusd';

/** Live nUSD numbers, read straight from the contracts on Elysium. */
const usd = (n: number) =>
  n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(1)}K` : `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const num = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}K` : n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default function Metrics() {
  const [s, setS] = useState<NusdStats | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      nusdStats()
        .then((r) => alive && setS(r))
        .catch(() => {});
    load();
    const t = setInterval(load, 60_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const supply = s ? Number(s.supply / BigInt(1e12)) / 1e6 : null; // 18 -> 6 decimals, then units
  const reserves = s ? Number(s.reserves) / 1e6 : null;
  const backing = s ? (s.supply === BigInt(0) ? 100 : (Number(s.reserves) * 1e12 * 100) / Number(s.supply)) : null;
  const fee = s ? Math.max(s.mintFeeBps, s.redeemFeeBps) / 100 : null;

  const metrics = [
    { value: supply !== null ? num(supply) : '—', label: 'nUSD in circulation' },
    { value: reserves !== null ? usd(reserves) : '—', label: 'USDC reserves' },
    { value: backing !== null ? `${Math.floor(backing)}%` : '—', label: 'Backed by USDC' },
    { value: fee !== null ? `${fee}%` : '—', label: 'Mint & redeem fee' },
  ];

  return (
    <section className="w-full max-w-[1536px] mx-auto px-3 md:px-5 py-6 md:py-12">
      <div className="bg-[rgba(11,42,74,0.02)] border border-[rgba(11,42,74,0.05)] rounded-[1.5rem] md:rounded-[3rem] p-8 md:p-16">
        {/* 2 cols on mobile (2x2), 4 cols on desktop — hairline dividers between cells */}
        <div className="grid grid-cols-2 md:grid-cols-4 [&>*]:border-[rgba(11,42,74,0.1)] [&>*:nth-child(even)]:border-l [&>*:nth-child(n+3)]:border-t md:[&>*:nth-child(n+2)]:border-l md:[&>*:nth-child(n+3)]:border-t-0">
          {metrics.map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-2 px-4 md:px-8 py-6 md:py-2 [&:nth-child(odd)]:pl-0 md:[&:nth-child(3)]:pl-8"
            >
              <span className="text-4xl md:text-5xl lg:text-6xl tracking-[-0.03em] text-[#0B2A4A]">{m.value}</span>
              <span className="text-sm md:text-base text-[#4A6585]">{m.label}</span>
            </motion.div>
          ))}
        </div>
        <p className="mt-8 text-xs text-[#4A6585]">Live from the nUSD contracts on Elysium.</p>
      </div>
    </section>
  );
}
