import { Sparkles } from 'lucide-react';

export default function HeroBadge() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-white/60 backdrop-blur-md border border-white/20 px-4 py-1.5 text-sm text-[#4A6585] shadow-sm">
      <Sparkles className="w-4 h-4 text-[#D4A64A]" />
      Fluid Staking on Elysium
    </div>
  );
}
