import { useEffect, useState } from 'react';
import SimplePage, { Card, Status } from './SimplePage';
import { nusdStats, type NusdStats } from '../app/nusd';
import { fromUnits } from '../app/montra';

export default function EconomicsPage() {
  const [s, setS] = useState<NusdStats | null>(null);
  useEffect(() => {
    nusdStats()
      .then(setS)
      .catch(() => {});
  }, []);

  const backing = s ? (s.supply === BigInt(0) ? 100 : (Number(s.reserves) * 1e12 * 100) / Number(s.supply)) : null;
  const live = [
    ['nUSD in circulation', s ? fromUnits(s.supply, 18, 2) : '…'],
    ['USDC reserves', s ? `$${fromUnits(s.reserves, 6, 2)}` : '…'],
    ['Backed by USDC', backing !== null ? `${Math.floor(backing)}%` : '…'],
    ['Supply cap', s ? (s.cap === BigInt(0) ? 'None' : fromUnits(s.cap, 18, 0)) : '…'],
    ['Mint fee', s ? `${s.mintFeeBps / 100}%` : '…'],
    ['Redeem fee', s ? `${s.redeemFeeBps / 100}%` : '…'],
  ];

  return (
    <SimplePage label="Economics" title="How NEREO works, in numbers" intro="nUSD is a fully backed dollar on Elysium. Here is how it holds its value — with live figures from the contracts.">
      <Card>
        <h2 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">nUSD, live</h2>
        <dl className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {live.map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-[#EEF5FB] px-4 py-3">
              <dt className="text-xs text-[#4A6585]">{k}</dt>
              <dd className="mt-1 text-[#0B2A4A] whitespace-nowrap">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-[#4A6585]">Read directly from the nUSD contracts on Elysium.</p>
      </Card>

      <Card>
        <h2 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">How nUSD keeps its $1 value</h2>
        <ol className="mt-4 space-y-3 list-decimal pl-5 text-[#4A6585] leading-relaxed">
          <li>
            <span className="text-[#0B2A4A]">Mint:</span> deposit USDC and receive the same amount of nUSD. The USDC stays in the
            contract.
          </li>
          <li>
            <span className="text-[#0B2A4A]">Redeem:</span> return nUSD at any time and get the same amount of USDC back.
          </li>
          <li>
            <span className="text-[#0B2A4A]">Always backed:</span> every nUSD is matched by USDC in the contract, and rounding always
            favours the reserve. The owner cannot move the reserve.
          </li>
          <li>
            <span className="text-[#0B2A4A]">Fees:</span> mint and redeem fees are capped at 1% in the contract code.
          </li>
        </ol>
        <a href="/docs#tokens" className="mt-5 inline-flex rounded-full bg-[#8EE8F0] px-5 py-2.5 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] transition-colors">
          View contracts
        </a>
      </Card>

      <Card>
        <Status>Live</Status>
        <h2 className="mt-4 text-2xl tracking-[-0.02em] text-[#0B2A4A]">Where staking yield comes from</h2>
        <p className="mt-3 text-[#4A6585] leading-relaxed">
          nUSD staking pays a fixed rate: 3.70% APY for 7 days or 5.50% APY for 30 days. Interest is paid from a reward
          reserve funded by the NEREO treasury, not from other users' deposits. When you stake, the full interest for your
          term is moved out of that reserve and set aside for you; if the reserve can't cover it, the stake is refused.
        </p>
        <p className="mt-3 text-[#4A6585] leading-relaxed">
          The rate you stake at never changes during your term. NEREO can change rates for new stakes, and can pause new
          stakes, but cannot stop a matured withdrawal or touch staked nUSD.
        </p>
      </Card>

      <Card>
        <Status>Live</Status>
        <h2 className="mt-4 text-2xl tracking-[-0.02em] text-[#0B2A4A]">NEREO</h2>
        <p className="mt-3 text-[#4A6585] leading-relaxed">
          The $NEREO token is live on Elysium and trades on Montra at 0xb6048e38c902d4c005756a7b85521fa8f6660a00. Its role in staking and governance will be published here.
        </p>
      </Card>
    </SimplePage>
  );
}
