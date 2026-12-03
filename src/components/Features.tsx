import { motion } from 'motion/react';
import TrendingTokens from './TrendingTokens';
import { Activity, ArrowUpRight, Layers } from 'lucide-react';

const card =
  'group relative bg-white rounded-[1.5rem] md:rounded-[2rem] overflow-hidden p-8 md:p-10 transition-shadow duration-500 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)]';

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export default function Features() {
  return (
    <section className="w-full max-w-[1536px] mx-auto px-3 md:px-5 py-6 md:py-12 bg-[#EEF5FB]">
      <TrendingTokens />

      {/* Header */}
      <motion.div
        {...reveal()}
        className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8 md:mb-12 px-2 md:px-4"
      >
        <h2 className="max-w-2xl text-4xl md:text-6xl leading-[1] tracking-[-0.03em] text-[#0B2A4A]">
          Architected for high-performance DeFi
        </h2>
        <motion.a
          href="/app/stake"
          whileHover={{ y: -3 }}
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="self-start md:self-auto inline-flex items-center gap-2 rounded-full border border-[rgba(11,42,74,0.2)] px-6 py-3 text-sm text-[#0B2A4A] transition-colors duration-300 hover:bg-[#8EE8F0] hover:border-[#8EE8F0]"
        >
          Start Staking
          <ArrowUpRight className="w-4 h-4" />
        </motion.a>
      </motion.div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-3 md:gap-5">
        {/* Card 1 — tall left */}
        <motion.article
          {...reveal(0)}
          className={`${card} md:row-span-2 min-h-[28rem] flex flex-col justify-between !bg-linear-to-br from-[#0B2A4A] via-[#0E4A7E] to-[#0E6BC2] hover:shadow-[0_12px_40px_rgba(14,107,194,0.25)]`}
        >
          {/* Soft cyan glow, echoing the logo light in the key art */}
          <div className="pointer-events-none absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#3FC6EA]/25 blur-3xl" />
          <Layers
            strokeWidth={1}
            className="pointer-events-none absolute -right-16 top-1/2 -translate-y-1/2 w-[28rem] h-[28rem] opacity-[0.08] text-white transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <h3 className="relative max-w-xs text-3xl md:text-4xl leading-[1.05] tracking-[-0.02em] text-white">
            Put your stablecoins on a fixed rate
          </h3>
          <p className="relative max-w-sm text-white/75 leading-relaxed">
            Swap USDC into nUSD 1:1, pick 7 or 30 days, and know exactly what you'll earn
            before you confirm.
          </p>
        </motion.article>

        {/* Card 2 — wide top right */}
        <motion.article
          {...reveal(0.1)}
          className={`${card} md:col-span-2 min-h-[16rem] flex flex-col justify-between !bg-linear-to-r from-[#0E6BC2] via-[#1E8FD8] to-[#3FC6EA] hover:shadow-[0_12px_40px_rgba(63,198,234,0.3)]`}
        >
          {/* Light shimmer, like sun on water */}
          <div className="pointer-events-none absolute -top-24 right-1/4 w-96 h-48 rounded-full bg-white/20 blur-3xl" />
          <Activity
            strokeWidth={1}
            className="pointer-events-none absolute -bottom-20 -right-10 w-[26rem] h-[26rem] opacity-[0.14] text-white transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <h3 className="relative text-3xl md:text-4xl tracking-[-0.02em] text-white">
            Interest locked in up front
          </h3>
          <p className="relative max-w-md text-white/85 leading-relaxed">
            The full interest for your term is set aside the moment you stake. When the term
            ends, principal and interest come back together.
          </p>
        </motion.article>

        {/* Card 3 — bottom right 1 */}
        <motion.article
          {...reveal(0.2)}
          className={`${card} min-h-[16rem] flex flex-col justify-between gap-6 !bg-[#0B2A4A] hover:shadow-[0_12px_40px_rgba(212,166,74,0.18)]`}
        >
          {/* Gold glow, from the coins in the key art */}
          <div className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[#D4A64A]/20 blur-3xl" />
          <div className="relative">
            <h3 className="text-2xl md:text-3xl tracking-[-0.02em] text-white">Fully backed</h3>
            <p className="mt-3 text-white/70 leading-relaxed">
              Every nUSD is backed 1:1 by USDC held in a public on-chain contract. Anyone can
              check the reserves.
            </p>
          </div>
          <a
            href="/docs#tokens"
            className="relative self-start rounded-full border border-[#8EE8F0]/60 px-5 py-2.5 text-sm text-[#8EE8F0] transition-colors duration-300 hover:bg-[#8EE8F0] hover:text-[#0B2A4A]"
          >
            View contracts
          </a>
        </motion.article>

        {/* Card 4 — bottom right 2 */}
        <motion.article
          {...reveal(0.3)}
          className={`${card} min-h-[16rem] flex flex-col justify-between`}
        >
          <h3 className="text-2xl md:text-3xl tracking-[-0.02em] text-[#0B2A4A]">Elysium Native</h3>
          <div className="flex flex-1 items-center justify-center py-6">
            <a
              href="/ecosystem"
              aria-label="Explore the NEREO ecosystem on Elysium"
              className="flex items-center justify-center w-20 h-20 rounded-full bg-[#E3EEF8] text-[#0B2A4A] transition-all duration-500 ease-out group-hover:scale-110 hover:bg-[#8EE8F0]"
            >
              <ArrowUpRight className="w-7 h-7" />
            </a>
          </div>
          <p className="text-sm text-[#4A6585]">USDC in, nUSD staked — one flow on Elysium.</p>
        </motion.article>
      </div>
    </section>
  );
}
