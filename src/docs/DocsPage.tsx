import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Logo from '../components/Logo';

type Section = { id: string; title: string; body: ReactNode };

const P = ({ children }: { children: ReactNode }) => (
  <p className="mt-4 text-[#4A6585] leading-relaxed">{children}</p>
);
const Li = ({ children }: { children: ReactNode }) => (
  <li className="pl-1 text-[#4A6585] leading-relaxed">{children}</li>
);
const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded-md bg-[#EEF5FB] px-1.5 py-0.5 text-[0.9em] text-[#0B2A4A]">{children}</code>
);

const sections: Section[] = [
  {
    id: 'overview',
    title: 'Overview',
    body: (
      <>
        <P>
          NEREO is a stablecoin staking protocol on Elysium. You bring USDC, swap it into nUSD — the
          NEREO dollar — and put it to work by staking it or depositing it into a Smart Vault.
        </P>
        <P>
          NEREO is in pre-launch. The app at <Code>/app</Code> is live as a preview, but contracts are not
          deployed yet, so no swap, stake or deposit can be sent.
        </P>
      </>
    ),
  },
  {
    id: 'how-it-works',
    title: 'How it works',
    body: (
      <ol className="mt-4 list-decimal pl-5 space-y-3">
        <Li>
          <strong className="text-[#0B2A4A]">Swap.</strong> Exchange Elysium USDC for nUSD at 1:1. NRO can
          also be swapped into nUSD at its market price.
        </Li>
        <Li>
          <strong className="text-[#0B2A4A]">Stake.</strong> Stake nUSD or NRO to earn rewards. Unstake any time
          unless a pool states a lock period.
        </Li>
        <Li>
          <strong className="text-[#0B2A4A]">Vaults.</strong> Deposit nUSD into a Smart Vault for a packaged
          strategy. Each vault shows its risk level, APY and TVL.
        </Li>
      </ol>
    ),
  },
  {
    id: 'tokens',
    title: 'Tokens',
    body: (
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[#4A6585] border-b border-[rgba(11,42,74,0.1)]">
              <th className="py-2 pr-4 font-normal">Token</th>
              <th className="py-2 pr-4 font-normal">What it is</th>
              <th className="py-2 font-normal">Use</th>
            </tr>
          </thead>
          <tbody className="text-[#0B2A4A]">
            <tr className="border-b border-[rgba(11,42,74,0.06)]">
              <td className="py-3 pr-4 whitespace-nowrap">nUSD</td>
              <td className="py-3 pr-4 text-[#4A6585]">NEREO's USD stablecoin, minted from USDC</td>
              <td className="py-3 text-[#4A6585]">Stake, deposit into vaults</td>
            </tr>
            <tr className="border-b border-[rgba(11,42,74,0.06)]">
              <td className="py-3 pr-4 whitespace-nowrap">NRO</td>
              <td className="py-3 pr-4 text-[#4A6585]">NEREO protocol token</td>
              <td className="py-3 text-[#4A6585]">Stake, swap into nUSD</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 whitespace-nowrap">USDC</td>
              <td className="py-3 pr-4 text-[#4A6585]">USD Coin on Elysium</td>
              <td className="py-3 text-[#4A6585]">Swap into nUSD</td>
            </tr>
          </tbody>
        </table>
        <P>Contract addresses will be published here at launch. Only trust addresses listed on this page.</P>
      </div>
    ),
  },
  {
    id: 'network',
    title: 'Network',
    body: (
      <>
        <P>NEREO runs on Elysium, the Hyperliquid-native layer 2 built by Kinetiq.</P>
        <dl className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            ['Network', 'Elysium'],
            ['Chain ID', '99901'],
            ['Gas token', 'HYPE'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-[#EEF5FB] px-4 py-3">
              <dt className="text-xs text-[#4A6585]">{k}</dt>
              <dd className="mt-1 text-[#0B2A4A]">{v}</dd>
            </div>
          ))}
        </dl>
      </>
    ),
  },
  {
    id: 'wallet',
    title: 'Connecting a wallet',
    body: (
      <>
        <P>NEREO never connects to your wallet on its own. Connecting takes two confirmations:</P>
        <ol className="mt-4 list-decimal pl-5 space-y-2">
          <Li>Approve the connection request in your wallet.</Li>
          <Li>Sign a short message proving you own the address. This is not a transaction and costs no gas.</Li>
        </ol>
        <P>
          The app then asks to switch your wallet to Elysium. Changing account in your wallet disconnects you,
          and you will need to verify again.
        </P>
      </>
    ),
  },
  {
    id: 'safety',
    title: 'Safety',
    body: (
      <ul className="mt-4 list-disc pl-5 space-y-2">
        <Li>NEREO will never ask for your seed phrase or private key.</Li>
        <Li>Check that you are on the official NEREO site before signing anything.</Li>
        <Li>The only official X account is @nereofi.</Li>
        <Li>DeFi carries smart-contract and market risk. Only deposit what you can afford to lose.</Li>
      </ul>
    ),
  },
  {
    id: 'faq',
    title: 'FAQ',
    body: (
      <div className="mt-4 space-y-3">
        {[
          ['When does NEREO launch?', 'Launch timing will be announced on X at @nereofi (x.com/nereofi).'],
          ['Is nUSD always worth $1?', 'nUSD is designed to track USD, and USDC swaps into nUSD at 1:1.'],
          ['Is the nUSD rate fixed?', 'No. Rates are variable and may change with market conditions. They are not guaranteed.'],
          ['Why is TVL empty?', 'TVL shows real numbers only once contracts are live.'],
        ].map(([q, a]) => (
          <details key={q} className="group rounded-2xl bg-[#EEF5FB] px-5 py-4">
            <summary className="cursor-pointer list-none flex justify-between gap-4 text-[#0B2A4A]">
              {q}
              <span className="text-[#4A6585] transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-[#4A6585] leading-relaxed">{a}</p>
          </details>
        ))}
      </div>
    ),
  },
];

export default function DocsPage() {
  const [active, setActive] = useState(sections[0].id);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-30% 0px -60% 0px' },
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <main className="min-h-screen bg-[#EEF5FB]">
      <header className="sticky top-0 z-30 px-3 md:px-5 pt-3 md:pt-5">
        <nav className="mx-auto max-w-[1240px] flex items-center justify-between rounded-full bg-white/80 backdrop-blur-xl border border-[rgba(11,42,74,0.06)] pl-5 pr-2 py-2 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <a href="/" className="flex items-center gap-2" aria-label="Back to home">
            <ArrowLeft className="w-4 h-4 text-[#4A6585]" />
            <Logo markClass="bg-[#8EE8F0]" size="w-6 h-6" />
            <span className="hidden sm:inline text-sm text-[#4A6585]">Docs</span>
          </a>
          <a
            href="/app"
            className="flex items-center gap-2 rounded-full bg-[#8EE8F0] pl-4 pr-1.5 py-1.5 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] transition-colors"
          >
            Open App
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0B2A4A]/10">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </a>
        </nav>
      </header>

      <div className="mx-auto max-w-[1240px] px-3 md:px-5 py-10 md:py-16 grid md:grid-cols-[220px_minmax(0,1fr)] gap-8">
        {/* Sidebar */}
        <aside className="md:sticky md:top-28 self-start">
          <ul className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0">
            {sections.map((s) => (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  className={`block rounded-full px-4 py-2 text-sm whitespace-nowrap transition-colors ${
                    active === s.id ? 'bg-white text-[#0B2A4A] shadow-sm' : 'text-[#4A6585] hover:text-[#0B2A4A]'
                  }`}
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        {/* Content */}
        <article className="rounded-[2rem] bg-white p-6 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h1 className="text-4xl md:text-5xl tracking-[-0.03em] text-[#0B2A4A]">NEREO Documentation</h1>
          <p className="mt-3 text-[#4A6585]">Everything you need to swap, stake and earn with nUSD on Elysium.</p>
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-28 pt-12">
              <h2 className="text-2xl md:text-3xl tracking-[-0.02em] text-[#0B2A4A]">{s.title}</h2>
              {s.body}
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
