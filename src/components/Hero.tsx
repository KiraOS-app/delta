import { motion } from 'motion/react';
import Navbar from './Navbar';
import HeroBadge from './HeroBadge';
import BottomLeftCard from './BottomLeftCard';
import BottomRightCorner from './BottomRightCorner';


const ease = [0.22, 1, 0.36, 1] as const;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
};

const item = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.8, ease } },
};

export default function Hero() {
  return (
    <div className="w-full h-screen min-h-[640px] flex items-center justify-center p-3 md:p-5 bg-[#EEF5FB]">
      <section className="relative w-full max-w-[1536px] h-full rounded-[1.5rem] md:rounded-[3rem] overflow-hidden flex flex-col items-center group">
        <picture className="absolute inset-0">
          <source media="(orientation: portrait)" srcSet="/hero-portrait.webp" />
          <img
            src="/hero.webp"
            alt=""
            className="w-full h-full object-cover object-center portrait:object-center portrait:scale-100"
          />
        </picture>
        {/* Soft sky wash so the headline reads over clouds */}
        <div className="absolute inset-0 bg-linear-to-b from-[#0B2A4A]/35 via-[#0B2A4A]/5 to-transparent" />

        <div className="relative z-10 w-full flex flex-col items-center">
          <Navbar />

          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="flex flex-col items-center text-center px-6 mt-16 md:mt-24 [@media(max-height:700px)]:mt-8 max-w-3xl"
          >
            <motion.div variants={item}>
              <HeroBadge />
            </motion.div>

            <motion.h1
              variants={item}
              className="mt-6 text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.95] tracking-[-0.04em] text-white drop-shadow-[0_2px_24px_rgba(11,42,74,0.35)]"
            >
              Fluid Asset Streams
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-6 max-w-xl text-base md:text-lg leading-relaxed text-white/90 drop-shadow-[0_1px_12px_rgba(11,42,74,0.4)]"
            >
              Swap USDC to rUSD on Elysium, stake it in Smart Vaults, and keep your capital
              in motion — stable yield that flows wherever your strategy goes.
            </motion.p>
          </motion.div>
        </div>

        <BottomLeftCard />
        <BottomRightCorner />
      </section>
    </div>
  );
}
