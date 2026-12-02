import { motion } from 'motion/react';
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
    <section className="w-full max-w-[1536px] mx-auto px-3 md:px-5 py-6 md:py-12 bg-[#f0f0f0]">
      {/* Header */}
      <motion.div
        {...reveal()}
        className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8 md:mb-12 px-2 md:px-4"
      >
        <h2 className="max-w-2xl text-4xl md:text-6xl leading-[1] tracking-[-0.03em] text-[#1E2A44]">
          Architected for high-performance DeFi
        </h2>
        <motion.a
          href="#"
          whileHover={{ y: -3 }}
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="self-start md:self-auto inline-flex items-center gap-2 rounded-full border border-[rgba(30,50,90,0.2)] px-6 py-3 text-sm text-[#1E2A44] transition-colors duration-300 hover:bg-[#1E2A44] hover:text-white"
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
          className={`${card} md:row-span-2 min-h-[28rem] flex flex-col justify-between`}
        >
          <Layers
            strokeWidth={1}
            className="pointer-events-none absolute -right-16 top-1/2 -translate-y-1/2 w-[28rem] h-[28rem] opacity-[0.02] text-black transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <h3 className="relative max-w-xs text-3xl md:text-4xl leading-[1.05] tracking-[-0.02em] text-[#1E2A44]">
            Unlock the liquidity of your staked assets
          </h3>
          <p className="relative max-w-sm text-[#5E6470] leading-relaxed">
            Receive a liquid receipt token the moment you stake. Trade it, lend it, or deploy it
            across protocols while your underlying position keeps earning.
          </p>
        </motion.article>

        {/* Card 2 — wide top right */}
        <motion.article
          {...reveal(0.1)}
          className={`${card} md:col-span-2 min-h-[16rem] flex flex-col justify-between`}
        >
          <Activity
            strokeWidth={1}
            className="pointer-events-none absolute -bottom-20 -right-10 w-[26rem] h-[26rem] opacity-[0.02] text-black transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <h3 className="relative text-3xl md:text-4xl tracking-[-0.02em] text-[#1E2A44]">
            Real-time Yields
          </h3>
          <p className="relative max-w-md text-[#5E6470] leading-relaxed">
            Rewards accrue every block and stream straight to your balance — no epochs to wait
            out, no manual claims.
          </p>
        </motion.article>

        {/* Card 3 — bottom right 1 */}
        <motion.article
          {...reveal(0.2)}
          className={`${card} min-h-[16rem] flex flex-col justify-between gap-6`}
        >
          <div>
            <h3 className="text-2xl md:text-3xl tracking-[-0.02em] text-[#1E2A44]">Bank-grade</h3>
            <p className="mt-3 text-[#5E6470] leading-relaxed">
              Smart contracts audited by independent security firms and monitored around the
              clock.
            </p>
          </div>
          <a
            href="#"
            className="self-start rounded-full border border-[rgba(30,50,90,0.2)] px-5 py-2.5 text-sm text-[#1E2A44] transition-colors duration-300 hover:bg-[#1E2A44] hover:text-white"
          >
            View Audits
          </a>
        </motion.article>

        {/* Card 4 — bottom right 2 */}
        <motion.article
          {...reveal(0.3)}
          className={`${card} min-h-[16rem] flex flex-col justify-between`}
        >
          <h3 className="text-2xl md:text-3xl tracking-[-0.02em] text-[#1E2A44]">Cross-Chain</h3>
          <div className="flex flex-1 items-center justify-center py-6">
            <button
              type="button"
              aria-label="Explore cross-chain"
              className="flex items-center justify-center w-20 h-20 rounded-full bg-[#ECECEC] text-[#1E2A44] transition-all duration-500 ease-out group-hover:scale-110 hover:bg-[#1E2A44] hover:text-white"
            >
              <ArrowUpRight className="w-7 h-7" />
            </button>
          </div>
          <p className="text-sm text-[#5E6470]">Move liquidity across chains in one step.</p>
        </motion.article>
      </div>
    </section>
  );
}
