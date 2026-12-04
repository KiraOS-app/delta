import { ArrowUpRight } from 'lucide-react';
import SimplePage, { Card } from './SimplePage';
import TokenIcon from '../app/TokenIcon';

const PRODUCTS = [
  { name: 'Market', href: '/app/market', live: true, text: 'Browse Elysium tokens with live prices, charts and trades.' },
  { name: 'Swap', href: '/app/swap', live: true, text: 'Swap USDC into nUSD 1:1, or trade Elysium tokens against HYPE and KNTQ.' },
  { name: 'Bridge', href: '/app/bridge', live: true, text: 'Move USDC or gas between Elysium and other EVM networks.' },
  { name: 'Portfolio', href: '/app/portfolio', live: true, text: 'See your balances on Elysium in one place.' },
  { name: 'Stake', href: '/app/stake', live: true, text: 'Stake nUSD at a fixed rate for 7 or 30 days. $NEREO staking comes with NEREO.' },
  { name: 'Smart Vaults', href: '/app/vault', live: true, text: 'Fixed-term nUSD vaults: 7-day and 30-day, rate locked at deposit.' },
];

const TOKENS = [
  { symbol: 'nUSD', text: 'The NEREO dollar, backed 1:1 by USDC.', live: true },
  { symbol: 'NEREO', text: 'The protocol token, live and trading on Montra. Staking and governance come next.', live: true },
];

export default function EcosystemPage() {
  return (
    <SimplePage label="Ecosystem" title="The NEREO ecosystem" intro="Everything NEREO offers on Elysium — what's live today and what's coming next.">
      <Card>
        <h2 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">Products</h2>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {PRODUCTS.map((p) => (
            <a key={p.name} href={p.href} className="group rounded-2xl bg-[#EEF5FB] px-4 py-4 hover:bg-[#E3EEF8] transition-colors">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[#0B2A4A]">{p.name}</p>
                <span className={`rounded-full px-2.5 py-0.5 text-xs ${p.live ? 'bg-[#8EE8F0]/50 text-[#0B2A4A]' : 'bg-white text-[#4A6585]'}`}>
                  {p.live ? 'Live' : 'Coming soon'}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#4A6585] leading-relaxed">{p.text}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-sm text-[#0E6BC2]">
                Open <ArrowUpRight className="w-3.5 h-3.5" />
              </p>
            </a>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">Tokens</h2>
        <ul className="mt-5 space-y-2">
          {TOKENS.map((t) => (
            <li key={t.symbol} className="flex items-center gap-3 rounded-2xl bg-[#EEF5FB] px-4 py-3">
              <TokenIcon symbol={t.symbol} size="w-10 h-10" />
              <div className="min-w-0 flex-1">
                <p className="text-[#0B2A4A]">{t.symbol}</p>
                <p className="text-sm text-[#4A6585]">{t.text}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ${t.live ? 'bg-[#8EE8F0]/50 text-[#0B2A4A]' : 'bg-white text-[#4A6585]'}`}>
                {t.live ? 'Live' : 'Coming soon'}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">Network</h2>
        <p className="mt-3 text-[#4A6585] leading-relaxed">
          NEREO runs on Elysium, the Hyperliquid-native layer 2 (chain ID 99901). Gas is paid in HYPE.
        </p>
        <a href="/docs#network" className="mt-4 inline-flex rounded-full bg-[#8EE8F0] px-5 py-2.5 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] transition-colors">
          Network details
        </a>
      </Card>
    </SimplePage>
  );
}
