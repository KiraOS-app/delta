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
          nUSD, the USDC ↔ nUSD minter and fixed-rate staking are live on Elysium. The NRO token is not live yet.
          Contracts have had an internal review and automated testing, not an independent audit yet.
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
          <strong className="text-[#0B2A4A]">Stake.</strong> Stake nUSD for 7 days (3.70% APY) or 30 days (5.50%
          APY). The interest for your whole term is set aside the moment you stake. When the term ends, withdraw
          principal plus interest; interest stops after that, so restake to keep earning.
        </Li>
        <Li>
          <strong className="text-[#0B2A4A]">Vaults.</strong> The 7-Day and 30-Day Vaults are the same fixed-rate
          staking, shown as vaults. Stakes are refused if the treasury-funded reward reserve can't cover their
          interest, so every accepted stake is fully paid for.
        </Li>
      </ol>
    ),
  },
  {
    id: 'tokens',
    title: 'Tokens',
    body: (
      <div className="mt-4">
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            ['nUSD', "NEREO's USD stablecoin", 'Stake for 7 or 30 days'],
            ['NRO', 'NEREO protocol token (not live)', 'Staking and governance, later'],
            ['USDC', 'USD Coin on Elysium', 'Swap into nUSD'],
          ].map(([sym, what, use]) => (
            <div key={sym} className="rounded-2xl bg-[#EEF5FB] px-4 py-3">
              <p className="text-[#0B2A4A]">{sym}</p>
              <p className="mt-1 text-sm text-[#4A6585]">{what}</p>
              <p className="mt-2 text-xs text-[#4A6585]">Use: {use}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-2 text-sm">
          {[
            ['nUSD token', '0xb3F9C2Ee8387Aee6046a32F8d46770135bb85B13'],
            ['nUSD minter (USDC ↔ nUSD)', '0xBA1EF12A530B674E42bA09df99524Ee66bD916F5'],
            ['nUSD staking (fixed rate, 7 / 30 days)', '0x5e23f6D488fa7703D0eC7eA4304a5Ff669E3D541'],
            ['USDC (Elysium)', '0xb47c4C8F73F009CC0C0d3f92B388d13E293F0B65'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-[#EEF5FB] px-4 py-3">
              <p className="text-xs text-[#4A6585]">{k}</p>
              <p className="mt-1 text-[#0B2A4A] break-all font-mono text-xs sm:text-sm">{v}</p>
            </div>
          ))}
        </div>
        <P>Only trust addresses listed on this page. The NRO contract will be added here when it launches.</P>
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
          ['Is NEREO live?', 'Yes: nUSD, the minter and fixed-rate staking are live on Elysium. NRO launch news goes out on X at @nereofi.'],
          ['Is nUSD always worth $1?', 'nUSD is designed to track USD, and USDC swaps into nUSD at 1:1.'],
          ['Is the staking rate fixed?', 'Yes, for each stake: the rate and interest are locked when you stake. Rates for new stakes can change.'],
          ['Can I unstake early?', 'No. Principal and interest unlock together at the end of the 7- or 30-day term.'],
          ['Where does the interest come from?', 'From a reward reserve the NEREO treasury funds. Your interest is moved out of it and set aside when you stake.'],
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

  // Keep the active chip visible in the phone chip row by scrolling only that
  // row sideways (scrollIntoView would also move the page and fight the reader).
  useEffect(() => {
    const row = document.getElementById('doc-chips');
    const chip = row?.querySelector<HTMLElement>(`[data-doc="${active}"]`);
    if (!row || !chip || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2, behavior: 'smooth' });
  }, [active]);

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

      <div className="mx-auto max-w-[1240px] px-3 md:px-5 pt-3 pb-10 md:py-16 grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] gap-4 md:gap-8">
        {/* Sidebar */}
        <aside className="min-w-0 sticky top-[68px] md:top-28 z-20 self-start -mx-3 px-3 py-2 md:mx-0 md:px-0 md:py-0 bg-[#EEF5FB]/90 md:bg-transparent backdrop-blur md:backdrop-blur-none">
          <ul id="doc-chips" className="relative flex md:flex-col gap-1 overflow-x-auto [scrollbar-width:none]">
            {sections.map((s) => (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  data-doc={s.id}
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
        <article className="min-w-0 rounded-[1.5rem] md:rounded-[2rem] bg-white p-5 sm:p-6 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] break-words">
          <h1 className="text-3xl sm:text-4xl md:text-5xl leading-tight tracking-[-0.03em] text-[#0B2A4A]">NEREO Documentation</h1>
          <p className="mt-3 text-[#4A6585]">Everything you need to swap, stake and earn with nUSD on Elysium.</p>
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-36 md:scroll-mt-28 pt-10 md:pt-12">
              <h2 className="text-2xl md:text-3xl tracking-[-0.02em] text-[#0B2A4A]">{s.title}</h2>
              {s.body}
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
