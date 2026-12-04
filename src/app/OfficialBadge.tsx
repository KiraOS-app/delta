import { BadgeCheck } from 'lucide-react';
import { TOKENS } from './config';

const OFFICIAL = new Set([TOKENS.NEREO.address, TOKENS.nUSD.address].filter(Boolean).map((a) => a.toLowerCase()));

export const isOfficial = (address?: string | null) => !!address && OFFICIAL.has(address.toLowerCase());

/** Blue check next to NEREO's own tokens ($NEREO, nUSD), so look-alikes with the same name stand out. */
export default function OfficialBadge({ address, className = 'w-4 h-4' }: { address?: string | null; className?: string }) {
  if (!isOfficial(address)) return null;
  return (
    <span title="Official NEREO token" aria-label="Official NEREO token" className="inline-flex shrink-0 text-[#0E6BC2]">
      <BadgeCheck className={className} />
    </span>
  );
}
