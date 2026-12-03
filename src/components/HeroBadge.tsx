import { Sparkles } from 'lucide-react';

export default function HeroBadge() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-white/60 backdrop-blur-md border border-white/20 px-4 py-1.5 text-sm text-[#5E6470] shadow-sm">
      <Sparkles className="w-4 h-4 text-[#1E3A8A]" />
      Fluid Staking on Elysium
    </div>
  );
}
