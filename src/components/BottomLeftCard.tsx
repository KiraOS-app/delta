import { motion } from 'motion/react';

export default function BottomLeftCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="absolute bottom-4 left-4 md:bottom-8 md:left-8 z-10 flex items-center gap-4 md:gap-6 rounded-[1.25rem] md:rounded-[1.75rem] bg-white/30 backdrop-blur-xl border border-white/30 p-4 md:p-5 pr-4 md:pr-5"
    >
      <div className="flex flex-col">
        <span className="text-2xl md:text-3xl tracking-tight text-[#0B2A4A]">5.2K</span>
        <span className="text-xs md:text-sm text-[#4A6585]">Active Yielders</span>
      </div>
      <a
        href="#"
        className="rounded-full bg-[#8EE8F0] px-4 py-2 text-sm text-[#0B2A4A] shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-md"
      >
        Join Discord
      </a>
    </motion.div>
  );
}
