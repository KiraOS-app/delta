import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

const CORNER_PATH = 'M56 56V0C56 30.9279 30.9279 56 0 56H56Z';

export default function BottomRightCorner() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.8 }}
      className="hidden md:block absolute bottom-0 right-0 z-10 bg-[#f0f0f0] p-6 pt-8 pl-14 rounded-tl-[3.5rem]"
    >
      {/* Inverted corner — top (sits above the cut-out, flush to the right edge) */}
      <svg
        className="absolute right-0 -top-[3.5rem] w-[3.5rem] h-[3.5rem]"
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden
      >
        <path d={CORNER_PATH} fill="#f0f0f0" />
      </svg>

      {/* Inverted corner — left (sits left of the cut-out, flush to the bottom edge) */}
      <svg
        className="absolute bottom-0 -left-[3.5rem] w-[3.5rem] h-[3.5rem]"
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden
      >
        <path d={CORNER_PATH} fill="#f0f0f0" />
      </svg>

      <a href="#" className="group/doc flex items-center gap-4">
        <span className="flex items-center justify-center w-12 h-12 rounded-full border border-[rgba(30,50,90,0.12)] bg-[rgba(30,50,90,0.03)] text-[#1E2A44] transition-all duration-300 group-hover/doc:bg-[#1E3A8A] group-hover/doc:text-white group-hover/doc:rotate-45">
          <ArrowUpRight className="w-5 h-5" />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[15px] text-[#1E2A44]">Documentation</span>
          <span className="text-sm text-[#5E6470]">Library</span>
        </span>
      </a>
    </motion.div>
  );
}
