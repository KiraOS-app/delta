import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { TOKENS } from '../app/config';

/** Hero card with the $NEREO contract address (CA). Hidden until TOKENS.NEREO.address is set at token launch. */
export default function BottomLeftCard() {
  const ca = TOKENS.NEREO.address;
  const [copied, setCopied] = useState(false);
  if (!ca) return null; // shown again automatically once the token address is filled in config.ts

  const copy = async () => {
    if (!ca) return;
    try {
      await navigator.clipboard.writeText(ca);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="absolute bottom-4 left-4 right-4 md:right-auto md:bottom-8 md:left-8 md:w-[26rem] lg:w-[34rem] z-10 flex items-center gap-3 md:gap-4 rounded-[1.25rem] md:rounded-[1.75rem] bg-white/30 backdrop-blur-xl border border-white/30 p-3 md:p-4"
    >
      <img src="/tokens/nro.png" alt="NEREO" className="shrink-0 w-10 h-10 md:w-11 md:h-11 rounded-full object-cover" />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] md:text-xs text-[#4A6585]">$NEREO contract</p>
        <p className="font-mono text-xs md:text-sm text-[#0B2A4A] truncate">{ca || 'Coming soon'}</p>
      </div>
      <button
        type="button"
        onClick={copy}
        disabled={!ca}
        aria-label="Copy contract address"
        className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-[#8EE8F0] text-[#0B2A4A] hover:bg-[#6FDCE8] disabled:opacity-40"
      >
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      </button>
    </motion.div>
  );
}
