import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

const CORNER_PATH = 'M56 56V0C56 30.9279 30.9279 56 0 56H56Z';

export default function BottomRightCorner() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.8 }}
      className="hidden md:block absolute bottom-0 right-0 z-10 bg-[#EEF5FB] p-6 pt-8 pl-14 rounded-tl-[3.5rem]"
    >
      {/* Inverted corner — top (sits above the cut-out, flush to the right edge) */}
      <svg
        className="absolute right-0 -top-[3.5rem] w-[3.5rem] h-[3.5rem]"
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden
      >
        <path d={CORNER_PATH} fill="#EEF5FB" />
      </svg>

      {/* Inverted corner — left (sits left of the cut-out, flush to the bottom edge) */}
      <svg
        className="absolute bottom-0 -left-[3.5rem] w-[3.5rem] h-[3.5rem]"
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden
      >
        <path d={CORNER_PATH} fill="#EEF5FB" />
      </svg>

      <a href="/docs" className="group/doc flex items-center gap-4">
        <span className="flex items-center justify-center w-12 h-12 rounded-full border border-[rgba(11,42,74,0.12)] bg-[rgba(11,42,74,0.03)] text-[#0B2A4A] transition-all duration-300 group-hover/doc:bg-[#8EE8F0] group-hover/doc:text-[#0B2A4A] group-hover/doc:rotate-45">
          <ArrowUpRight className="w-5 h-5" />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[15px] text-[#0B2A4A]">Documentation</span>
          <span className="text-sm text-[#4A6585]">Library</span>
        </span>
      </a>
    </motion.div>
  );
}
