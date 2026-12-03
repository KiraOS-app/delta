import { motion } from 'motion/react';
import { ArrowUpRight, BookOpen } from 'lucide-react';


export default function CTA() {
  return (
    <div className="w-full flex items-center justify-center p-3 md:p-5 bg-[#EEF5FB]">
      <section className="relative w-full max-w-[1536px] min-h-[36rem] md:min-h-[44rem] rounded-[1.5rem] md:rounded-[3rem] overflow-hidden flex flex-col items-center justify-center">
        <picture className="absolute inset-0">
          <source media="(orientation: portrait)" srcSet="/hero-portrait.webp" />
          <img
            src="/hero.webp"
            alt=""
            className="w-full h-full object-cover object-right scale-110 portrait:object-center portrait:scale-100"
          />
        </picture>
        <div className="absolute inset-0 bg-linear-to-t from-[#0B2A4A]/80 via-[#0B2A4A]/45 to-[#0B2A4A]/20" />

        <div className="relative z-10 flex flex-col items-center text-center px-6 text-white">
          <motion.h2
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-5xl md:text-7xl lg:text-8xl leading-[0.95] tracking-[-0.04em]"
          >
            Melt rigid assets into fluid yield.
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex flex-row flex-wrap items-center justify-center gap-3"
          >
            <a
              href="/app"
              className="group/btn flex items-center gap-3 rounded-full bg-white pl-6 pr-1.5 py-1.5 text-[#0B2A4A] transition-all duration-300 hover:shadow-xl hover:shadow-black/10"
            >
              Launch App
              <span className="flex items-center justify-center w-9 h-9 rounded-full bg-[#0E6BC2] text-white transition-transform duration-300 group-hover/btn:rotate-45">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </a>
            <a
              href="#"
              className="flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-6 py-3 text-white transition-colors duration-300 hover:bg-white/20"
            >
              <BookOpen className="w-4 h-4" />
              Read Docs
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
