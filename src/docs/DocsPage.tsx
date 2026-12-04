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

const H3 = ({ children }: { children: ReactNode }) => (
  <h3 className="mt-8 text-lg md:text-xl tracking-[-0.01em] text-[#0B2A4A]">{children}</h3>
);
const B = ({ children }: { children: ReactNode }) => <strong className="text-[#0B2A4A] font-normal">{children}</strong>;
const Note = ({ children }: { children: ReactNode }) => (
  <div className="mt-4 rounded-2xl border border-[#8EE8F0] bg-[#8EE8F0]/15 px-4 py-3 text-sm text-[#0B2A4A] leading-relaxed">{children}</div>
);

/** Simple responsive table: scrolls sideways on phones instead of squashing. */
function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-2xl bg-[#EEF5FB]">
      <table className="w-full min-w-[480px] text-sm">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-3 text-left font-normal text-xs text-[#4A6585]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-white">
              {r.map((c, j) => (
                <td key={j} className="px-4 py-3 align-top text-[#0B2A4A]">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Addr = ({ a }: { a: string }) => <span className="font-mono text-xs break-all">{a}</span>;

const CONTRACTS: [string, string, string][] = [
  ['$NEREO token', '0xb6048e38c902d4c005756a7b85521fa8f6660a00', 'The NEREO protocol token (ERC-20, 18 decimals), trading on Montra'],
  ['nUSD token', '0xb3F9C2Ee8387Aee6046a32F8d46770135bb85B13', 'The NEREO dollar (ERC-20, 18 decimals)'],
  ['nUSD minter', '0xBA1EF12A530B674E42bA09df99524Ee66bD916F5', 'Swaps USDC ↔ nUSD 1:1 and holds the USDC reserve'],
  ['nUSD staking', '0x5e23f6D488fa7703D0eC7eA4304a5Ff669E3D541', 'Fixed-rate staking, 7 and 30 days'],
  ['USDC (Elysium)', '0xb47c4C8F73F009CC0C0d3f92B388d13E293F0B65', 'Collateral behind nUSD (6 decimals)'],
  ['Old Core Vault (snUSD)', '0xCA31F3D2C775d092bB236A0E36EdB25Bf3791F65', 'Retired, withdraw only'],
  ['Old Boost Vault (bnUSD)', '0x9C7BA64b4fFF03162dbA0dEba3a79a285d155F67', 'Retired, withdraw only'],
];

const sections: Section[] = [
  {
    id: 'overview',
    title: 'Overview',
    body: (
      <>
        <P>
          NEREO is a stablecoin protocol on Elysium. You bring USDC, swap it 1:1 into nUSD — the NEREO dollar — and
          stake it at a fixed rate for 7 or 30 days. Around that, the NEREO app lets you browse and trade Elysium tokens,
          bridge funds in from other networks and track your balances.
        </P>
        <P>Three ideas run through everything:</P>
        <ul className="mt-4 list-disc pl-5 space-y-2">
          <Li>
            <B>Fully backed.</B> Every nUSD is created only when the same amount of USDC goes into the minter, and can
            always be swapped back the other way.
          </Li>
          <Li>
            <B>Known returns.</B> When you stake, you see exactly how much you will earn and when it unlocks, and that
            interest is set aside for you on the spot.
          </Li>
          <Li>
            <B>Readable on-chain.</B> Supply, reserves, rates and the staking reserve are read straight from the contracts.
            Nothing on the site is a typed-in number.
          </Li>
        </ul>
        <H3>What is live</H3>
        <Table
          head={['Feature', 'Status', 'Where']}
          rows={[
            ['nUSD + minter (USDC ↔ nUSD)', 'Live', 'App → Swap'],
            ['Fixed-rate staking (7 / 30 days)', 'Live', 'App → Stake, App → Vault'],
            ['Market, token pages, trading', 'Live', 'App → Market, App → Swap'],
            ['Bridge', 'Live', 'App → Bridge'],
            ['Portfolio', 'Live', 'App → Portfolio'],
            ['$NEREO token', 'Live', 'App → Swap, Market'],
            ['$NEREO staking', 'Coming soon', '—'],
            ['Governance', 'Planned', '/governance'],
          ]}
        />
        <Note>
          Contracts have had an internal security review and automated testing, not an independent audit yet. nUSD supply
          is capped at 10,000 while that is the case.
        </Note>
      </>
    ),
  },
  {
    id: 'how-it-works',
    title: 'How it works',
    body: (
      <>
        <P>A full round trip, start to finish:</P>
        <ol className="mt-4 list-decimal pl-5 space-y-3">
          <Li>
            <B>Get USDC and a little HYPE on Elysium.</B> If your funds are on another network, use{' '}
            <a href="/app/bridge" className="underline">Bridge</a>. HYPE pays gas on Elysium.
          </Li>
          <Li>
            <B>Swap USDC → nUSD.</B> In <a href="/app/swap" className="underline">Swap</a>, pick USDC → nUSD. The first
            time, your wallet asks you to approve USDC; then you confirm the swap. You receive the same amount of nUSD
            (minus the mint fee, currently 0%).
          </Li>
          <Li>
            <B>Stake nUSD.</B> In <a href="/app/stake" className="underline">Stake</a>, choose 7 days (3.70% APY) or 30
            days (5.50% APY), enter an amount, and check “You earn” and “Unlocks”. Approve nUSD once, then confirm the stake.
          </Li>
          <Li>
            <B>Wait for the term to end.</B> Your stake appears under “Your stakes” with a progress bar and its unlock date.
            Principal can't be withdrawn before then.
          </Li>
          <Li>
            <B>Withdraw.</B> When the stake shows “Matured”, tap Withdraw. Principal and interest arrive together in one
            transaction. Interest stops at maturity, so stake again to keep earning.
          </Li>
          <Li>
            <B>Swap back to USDC any time.</B> In Swap, pick nUSD → USDC. The minter burns your nUSD and sends the same
            amount of USDC (minus the redeem fee, currently 0%).
          </Li>
        </ol>
        <H3>Approvals</H3>
        <P>
          Moving a token through a contract takes two steps the first time: an approval that lets the contract pull that
          token, then the action itself. The app only asks for the amount you entered, and only when the existing approval
          is too small.
        </P>
      </>
    ),
  },
  {
    id: 'nusd',
    title: 'nUSD',
    body: (
      <>
        <P>
          nUSD is an ERC-20 stablecoin with 18 decimals. It can only be created by the nUSD minter, and the minter only
          creates it when USDC comes in.
        </P>
        <H3>Minting and redeeming</H3>
        <ul className="mt-4 list-disc pl-5 space-y-2">
          <Li>
            <B>Mint:</B> send USDC, receive the same dollar amount of nUSD, minus the mint fee.
          </Li>
          <Li>
            <B>Redeem:</B> return nUSD, receive the same dollar amount of USDC, minus the redeem fee. The nUSD is burned.
          </Li>
          <Li>
            <B>Fees:</B> both are 0% today. They can be set to at most 1% each; the contract refuses anything higher. Fees
            stay in the minter as USDC, so reserves always cover the nUSD in circulation.
          </Li>
          <Li>
            <B>Supply cap:</B> 10,000 nUSD for now. Minting beyond the cap is refused; redeeming is never limited by it.
          </Li>
          <Li>
            <B>Slippage guard:</B> every mint and redeem carries a minimum output, so you never receive less than the
            preview minus your slippage setting.
          </Li>
        </ul>
        <H3>Checking the backing</H3>
        <P>
          The landing page shows nUSD in circulation, USDC reserves and the backing ratio, read live from the contracts.
          You can check the same numbers yourself: compare <code>totalSupply()</code> of the nUSD token with the minter's{' '}
          <code>reserves()</code>. USDC has 6 decimals and nUSD has 18, so 1 USDC unit equals 10¹² nUSD units.
        </P>
        <H3>What the owner can do</H3>
        <ul className="mt-4 list-disc pl-5 space-y-2">
          <Li>Pause minting, and separately pause redeeming, for example during an incident.</Li>
          <Li>Change fees (max 1%), the supply cap and where fees go.</Li>
          <Li>Choose which contract is allowed to mint nUSD.</Li>
        </ul>
        <P>The owner cannot take USDC out of the reserve or move anyone's nUSD.</P>
      </>
    ),
  },
  {
    id: 'staking',
    title: 'Staking',
    body: (
      <>
        <P>
          nUSD staking works like a fixed-term deposit. You pick a term, your nUSD is locked for that term, and you get it
          back with a fixed amount of interest when it ends.
        </P>
        <Table
          head={['Term', 'Fixed APY', 'Earned on 1,000 nUSD', 'Early exit']}
          rows={[
            ['7 days', '3.70%', '≈ 0.71 nUSD', 'No'],
            ['30 days', '5.50%', '≈ 4.52 nUSD', 'No'],
          ]}
        />
        <H3>How interest is calculated</H3>
        <P>
          Interest = amount × APY × term ÷ 365 days. It is calculated once, when you stake, and shown before you confirm.
          It rounds down to the smallest unit, so very small stakes can earn zero.
        </P>
        <H3>Where interest comes from</H3>
        <P>
          Interest is paid from a <B>reward reserve</B> that the NEREO treasury funds with nUSD. It never comes from other
          stakers' deposits. When you stake, your full interest is moved out of the free reserve and set aside for your
          stake. If the free reserve can't cover it, the stake is refused — so the contract can never promise more than it
          holds. The app shows the largest stake that fits right now.
        </P>
        <H3>At maturity</H3>
        <ul className="mt-4 list-disc pl-5 space-y-2">
          <Li>Withdraw sends principal and interest together.</Li>
          <Li>Interest stops at the unlock time. Leaving funds in longer earns nothing extra.</Li>
          <Li>Only the wallet that staked can withdraw. Each stake is separate, so you can hold several with different dates.</Li>
          <Li>Withdrawals of matured stakes can never be paused.</Li>
        </ul>
        <H3>Rate changes</H3>
        <P>
          NEREO can change the rate of a term, switch a term off or pause new stakes. None of this affects stakes that are
          already open: your rate and interest are fixed the moment you stake.
        </P>
        <H3>$NEREO staking</H3>
        <P>$NEREO staking is coming soon. Its terms will be published here first.</P>
      </>
    ),
  },
  {
    id: 'vaults',
    title: 'Smart Vaults',
    body: (
      <>
        <P>
          The Vault tab shows the same fixed-rate staking as two vaults: the <B>7-Day Vault</B> (3.70% APY) and the{' '}
          <B>30-Day Vault</B> (5.50% APY). Depositing into a vault opens a stake on that term; your stakes from either tab
          appear in both.
        </P>
        <H3>Old vaults</H3>
        <P>
          The first version used two variable-rate vaults (snUSD and bnUSD). They are retired: closed to new deposits but
          still withdrawable. If you hold a balance in one, it shows under your stakes with a “Withdraw all” button; the
          old Boost Vault keeps its 30-day lock from your last deposit.
        </P>
      </>
    ),
  },
  {
    id: 'swap-market',
    title: 'Swap & Market',
    body: (
      <>
        <H3>Swap</H3>
        <ul className="mt-4 list-disc pl-5 space-y-2">
          <Li>
            <B>USDC ↔ nUSD</B> goes through the nUSD minter at 1:1 with no price impact.
          </Li>
          <Li>
            <B>Elysium tokens</B> trade against their pool pair, usually HYPE or KNTQ. Pick that pair as the other side, or
            swap between two listed tokens directly.
          </Li>
          <Li>
            <B>Max slippage</B> (default 1%) sets the least you will accept. If the price moves more than that before your
            transaction lands, it is cancelled and you keep your tokens.
          </Li>
        </ul>
        <H3>Market</H3>
        <P>
          The Market tab lists tokens trading on Elysium with live prices, trending first. Tap a token for its price chart
          and recent trades. New tokens can be extremely volatile and thinly traded.
        </P>
        <H3>Portfolio</H3>
        <P>Portfolio shows the tokens your connected wallet holds on Elysium and their value.</P>
      </>
    ),
  },
  {
    id: 'bridge',
    title: 'Bridge',
    body: (
      <>
        <P>
          Bridge moves USDC or the native gas token between Elysium and other EVM networks, such as HyperEVM, Ethereum,
          Arbitrum and Base. Pick the source and destination network and token, enter an amount, check the quote, and
          confirm in your wallet.
        </P>
        <ul className="mt-4 list-disc pl-5 space-y-2">
          <Li>The quote shows what you will receive after fees. It can change slightly before you confirm.</Li>
          <Li>Your wallet must be on the source network; the app asks to switch if needed.</Li>
          <Li>Most transfers arrive within a few minutes. Keep a little gas on the destination network to use the funds.</Li>
        </ul>
      </>
    ),
  },
  {
    id: 'tokens',
    title: 'Contracts',
    body: (
      <>
        <P>All NEREO contracts live on Elysium (chain 99901). Only trust addresses listed on this page.</P>
        <div className="mt-4 space-y-2">
          {CONTRACTS.map(([k, v, what]) => (
            <div key={k} className="rounded-2xl bg-[#EEF5FB] px-4 py-3">
              <p className="text-xs text-[#4A6585]">
                {k} · {what}
              </p>
              <p className="mt-1 text-[#0B2A4A] break-all font-mono text-xs sm:text-sm">{v}</p>
            </div>
          ))}
        </div>
        <P>
          Owner of all NEREO contracts: <Addr a="0x323f50fa12ef80C44Da74854BB3e53617d664620" />. The plan is to move
          ownership to a multisig.
        </P>
        <P>
          Source code, tests and deploy scripts:{' '}
          <a href="https://github.com/nereofi/nereo-contracts" target="_blank" rel="noopener noreferrer" className="underline text-[#0B2A4A]">
            github.com/nereofi/nereo-contracts
          </a>
          .
        </P>
      </>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <>
        <ul className="mt-4 list-disc pl-5 space-y-2">
          <Li>Built on OpenZeppelin contracts (v5.1), Solidity 0.8.24.</Li>
          <Li>
            Every change runs unit, fuzz and invariant tests in CI — tens of thousands of random calls per run checking that
            nUSD is always fully backed and that every staked position can always be paid.
          </Li>
          <Li>Static analysis with Slither on every change; no issues above informational.</Li>
          <Li>An internal security review covers all live contracts. An independent audit is planned before the supply cap rises.</Li>
        </ul>
        <H3>Owner powers, in short</H3>
        <Table
          head={['Contract', 'Owner can', 'Owner cannot']}
          rows={[
            ['nUSD minter', 'Pause mint or redeem, set fees (≤ 1%), set the cap', 'Take the USDC reserve'],
            ['nUSD token', 'Choose the minter contract', 'Move or burn your nUSD'],
            [
              'Staking',
              'Fund or withdraw the free reserve, change rates for new stakes, pause new stakes',
              'Touch staked nUSD or promised interest, block matured withdrawals',
            ],
          ]}
        />
        <P>Ownership can't be renounced on the staking contract, so the reserve can always be managed.</P>
      </>
    ),
  },
  {
    id: 'fees',
    title: 'Fees',
    body: (
      <Table
        head={['Action', 'NEREO fee', 'Other costs']}
        rows={[
          ['Mint nUSD (USDC → nUSD)', '0% (max 1%)', 'Gas'],
          ['Redeem nUSD (nUSD → USDC)', '0% (max 1%)', 'Gas'],
          ['Stake / withdraw', 'None', 'Gas'],
          ['Swap Elysium tokens', 'None', 'Pool fee, price impact, gas'],
          ['Bridge', 'None', 'Bridge and gas fees, shown in the quote'],
        ]}
      />
    ),
  },
  {
    id: 'risks',
    title: 'Risks',
    body: (
      <ul className="mt-4 list-disc pl-5 space-y-2">
        <Li>
          <B>Smart-contract risk.</B> Bugs or exploits could cause a partial or total loss. The contracts are not
          independently audited yet.
        </Li>
        <Li>
          <B>USDC risk.</B> nUSD is only as good as the USDC behind it. If USDC on Elysium loses its peg or is frozen, nUSD
          is affected too.
        </Li>
        <Li>
          <B>Lock risk.</B> Staked nUSD can't be withdrawn before the term ends, even if you need it.
        </Li>
        <Li>
          <B>Admin risk.</B> The owner can pause minting or redeeming. Until ownership moves to a multisig, that power sits
          with a single wallet.
        </Li>
        <Li>
          <B>Market risk.</B> Elysium tokens other than nUSD and USDC can move fast and fall to zero.
        </Li>
      </ul>
    ),
  },
  {
    id: 'network',
    title: 'Network',
    body: (
      <>
        <P>NEREO runs on Elysium, the Hyperliquid-native layer 2 built by Kinetiq.</P>
        <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            ['Network name', 'Elysium'],
            ['Chain ID', '99901'],
            ['Gas token', 'HYPE'],
            ['Public RPC', 'https://rpc.elysium.kinetiq.xyz'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-[#EEF5FB] px-4 py-3">
              <dt className="text-xs text-[#4A6585]">{k}</dt>
              <dd className="mt-1 text-[#0B2A4A] break-all">{v}</dd>
            </div>
          ))}
        </dl>
        <P>
          You don't need to add the network by hand: when you connect, the app asks your wallet to add or switch to
          Elysium.
        </P>
      </>
    ),
  },
  {
    id: 'wallet',
    title: 'Connecting a wallet',
    body: (
      <>
        <P>
          Use any browser wallet (it is detected automatically) or WalletConnect to connect a mobile wallet by QR code or
          deep link. NEREO never connects on its own. Connecting takes two confirmations:
        </P>
        <ol className="mt-4 list-decimal pl-5 space-y-2">
          <Li>Approve the connection request in your wallet.</Li>
          <Li>Sign a short message proving you own the address. This is not a transaction and costs no gas.</Li>
        </ol>
        <P>
          The app then asks to switch your wallet to Elysium. Changing account in your wallet disconnects you, and you will
          need to verify again.
        </P>
      </>
    ),
  },
  {
    id: 'safety',
    title: 'Safety',
    body: (
      <ul className="mt-4 list-disc pl-5 space-y-2">
        <Li>NEREO will never ask for your seed phrase or private key, and never DMs first.</Li>
        <Li>Check you are on nereofi.com before signing anything, and read what your wallet asks you to sign.</Li>
        <Li>Compare contract addresses with the Contracts section above.</Li>
        <Li>The only official X account is @nereofi.</Li>
        <Li>Only deposit what you can afford to lose.</Li>
      </ul>
    ),
  },
  {
    id: 'faq',
    title: 'FAQ',
    body: (
      <div className="mt-4 space-y-3">
        {[
          ['Is NEREO live?', 'Yes. nUSD, the minter and fixed-rate staking are live on Elysium. The $NEREO token is live too, trading on Montra. News goes out on X at @nereofi.'],
          ['Is nUSD always worth $1?', 'nUSD is designed to track the dollar and can always be swapped for USDC 1:1 (minus any redeem fee) while redeeming is not paused. Its value depends on USDC.'],
          ['Is the staking rate fixed?', 'Yes, for each stake. Your rate and interest are locked when you stake. Rates for new stakes can change.'],
          ['Can I unstake early?', 'No. Principal and interest unlock together at the end of the 7- or 30-day term.'],
          ['Where does the interest come from?', 'From a reward reserve funded by the NEREO treasury. Your interest is moved out of it and set aside when you stake, never paid from other users’ deposits.'],
          ['Why was my stake refused?', 'Either new stakes are paused, the term is switched off, or the free reward reserve can’t cover the interest. The app shows the largest stake that fits right now.'],
          ['What happens after my stake matures?', 'Nothing until you withdraw. Your nUSD and interest wait for you, but earn nothing more. Withdraw and stake again to keep earning.'],
          ['Do I need HYPE?', 'Yes, a little. HYPE pays gas for every transaction on Elysium.'],
          ['Why do I approve before swapping or staking?', 'ERC-20 tokens need permission before a contract can move them. You approve once per token and contract, for the amount you entered.'],
          ['Has NEREO been audited?', 'Not independently yet. All contracts have had an internal review plus automated tests and static analysis. The supply cap stays low until an audit is done.'],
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

const idFromHash = () => {
  const h = window.location.hash.slice(1);
  return sections.some((s) => s.id === h) ? h : sections[0].id;
};

export default function DocsPage() {
  const [active, setActive] = useState(idFromHash);

  // Each section is its own page: /docs#staking shows only Staking.
  useEffect(() => {
    const onHash = () => {
      setActive(idFromHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Keep the active chip visible in the phone chip row by scrolling only that row sideways.
  useEffect(() => {
    const row = document.getElementById('doc-chips');
    const chip = row?.querySelector<HTMLElement>(`[data-doc="${active}"]`);
    if (!row || !chip || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2, behavior: 'smooth' });
  }, [active]);

  const i = sections.findIndex((s) => s.id === active);
  const cur = sections[i];
  const prev = sections[i - 1];
  const next = sections[i + 1];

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

        {/* Content: one section per page */}
        <article className="min-w-0 rounded-[1.5rem] md:rounded-[2rem] bg-white p-5 sm:p-6 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] break-words">
          <p className="text-sm text-[#4A6585]">NEREO Docs</p>
          <section key={cur.id} id={cur.id}>
            <h1 className="mt-2 text-3xl sm:text-4xl md:text-5xl leading-tight tracking-[-0.03em] text-[#0B2A4A]">{cur.title}</h1>
            {cur.body}
          </section>

          <nav className="mt-12 pt-6 border-t border-[rgba(11,42,74,0.08)] grid grid-cols-2 gap-3">
            {prev ? (
              <a href={`#${prev.id}`} className="rounded-2xl bg-[#EEF5FB] px-4 py-3 hover:bg-[#E2EEF8]">
                <span className="block text-xs text-[#4A6585]">← Previous</span>
                <span className="block text-[#0B2A4A]">{prev.title}</span>
              </a>
            ) : (
              <span />
            )}
            {next ? (
              <a href={`#${next.id}`} className="rounded-2xl bg-[#EEF5FB] px-4 py-3 text-right hover:bg-[#E2EEF8]">
                <span className="block text-xs text-[#4A6585]">Next →</span>
                <span className="block text-[#0B2A4A]">{next.title}</span>
              </a>
            ) : (
              <span />
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
