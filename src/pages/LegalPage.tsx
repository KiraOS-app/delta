import type { ReactNode } from 'react';
import SimplePage, { Card } from './SimplePage';

const UPDATED = 'December 3, 2026';

const H = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-8 first:mt-0 text-xl tracking-[-0.01em] text-[#0B2A4A]">{children}</h2>
);
const P = ({ children }: { children: ReactNode }) => <p className="mt-3 text-[#4A6585] leading-relaxed">{children}</p>;
const UL = ({ items }: { items: string[] }) => (
  <ul className="mt-3 space-y-2 list-disc pl-5 text-[#4A6585] leading-relaxed">
    {items.map((i) => (
      <li key={i}>{i}</li>
    ))}
  </ul>
);

function Terms() {
  return (
    <Card>
      <H>1. About these terms</H>
      <P>
        These Terms of Use govern your use of nereofi.com and the NEREO app (the "Interface"). By using the Interface you
        agree to them. If you do not agree, do not use the Interface.
      </P>
      <H>2. What the Interface is</H>
      <P>
        The Interface is a website that helps you read public blockchain data and prepare transactions for smart contracts
        on Elysium and other networks. NEREO never holds your funds or your keys. Every transaction is signed and sent by
        you from your own wallet.
      </P>
      <H>3. Third-party services</H>
      <P>
        Some features rely on services we do not control, including Montra (token data and trading on Elysium), Relay
        (bridging), WalletConnect and public RPC providers. Their availability, prices and terms are their own.
      </P>
      <H>4. Eligibility</H>
      <P>
        You must be of legal age where you live and allowed to use these services under your local laws. You may not use
        the Interface if you are subject to sanctions or located where its use is prohibited.
      </P>
      <H>5. Your responsibilities</H>
      <UL
        items={[
          'Check every transaction in your wallet before you sign it.',
          'Keep your seed phrase and private keys secret. NEREO will never ask for them.',
          'Make your own decisions; nothing on the Interface is financial, investment, legal or tax advice.',
          'Pay any taxes that apply to your activity.',
        ]}
      />
      <H>6. No warranty</H>
      <P>
        The Interface is provided "as is" and "as available", without warranties of any kind. Features may change, pause or
        stop at any time. A staking rate is fixed for a position once it is opened, but rates for new stakes can change, and payment depends on the smart contracts working as intended.
      </P>
      <H>7. Limitation of liability</H>
      <P>
        To the fullest extent the law allows, NEREO and its contributors are not liable for losses arising from your use of
        the Interface, smart contracts, third-party services or blockchain networks, including lost funds, failed
        transactions or price movements.
      </P>
      <H>8. Changes</H>
      <P>We may update these terms. The date at the top shows the latest version. Continued use means you accept the changes.</P>
      <H>9. Contact</H>
      <P>Questions: reach us on X at @nereofi.</P>
    </Card>
  );
}

function Privacy() {
  return (
    <Card>
      <H>What we collect</H>
      <P>
        NEREO has no accounts and does not ask for your name, email or other personal details. When you connect a wallet,
        your public address is used in your browser to show balances and prepare transactions. We do not store it on a
        server.
      </P>
      <H>What stays in your browser</H>
      <P>
        To load faster, the app keeps short-lived copies of public data (token lists, prices, chain lists) in your
        browser's session storage. It is cleared when you close the tab. We do not use tracking or advertising cookies.
      </P>
      <H>Services that receive requests</H>
      <P>Your browser talks directly to these services, which may see your IP address and the requests you make:</P>
      <UL
        items={[
          'Vercel — hosts the website.',
          'Montra API — token lists, prices, charts and trades.',
          'Relay — bridge quotes and chain information.',
          'Public Elysium and Ethereum RPC endpoints — reading balances and contract data.',
          'WalletConnect — only if you choose it to connect a mobile wallet.',
          'Your wallet provider — when you connect, sign or send a transaction.',
        ]}
      />
      <H>On-chain data</H>
      <P>
        Transactions you send are recorded on public blockchains. They are visible to anyone and cannot be deleted by
        NEREO.
      </P>
      <H>Changes and contact</H>
      <P>We may update this policy; the date at the top shows the latest version. Questions: @nereofi on X.</P>
    </Card>
  );
}

function Risk() {
  return (
    <Card>
      <P>Using DeFi involves real risk. Please read this before you use NEREO.</P>
      <H>Smart contract risk</H>
      <P>Contracts can contain bugs or be exploited, which can lead to a partial or total loss of funds.</P>
      <H>Stablecoin risk</H>
      <P>
        nUSD and USDC are designed to track the US dollar, but stablecoins can lose their peg because of market stress,
        collateral problems or issuer actions.
      </P>
      <H>Rates and lock periods</H>
      <P>
        nUSD staking pays a fixed rate for a fixed term, set aside from a treasury-funded reserve when you stake. Staked nUSD
        cannot be withdrawn before the term ends. Rates for new stakes can change or go to zero, and new stakes are refused
        when the reserve runs out.
      </P>
      <H>Market and liquidity risk</H>
      <P>
        Token prices, especially new tokens on Elysium, can move fast and fall to zero. Thin liquidity can cause high price
        impact and slippage.
      </P>
      <H>Bridge and network risk</H>
      <P>
        Bridges and blockchains can be delayed, congested, paused or attacked. Elysium is a young network, and its operators
        may change or pause it.
      </P>
      <H>Third-party risk</H>
      <P>NEREO uses services such as Montra, Relay and WalletConnect. Problems with them can affect your transactions.</P>
      <H>Your responsibility</H>
      <P>
        Only use funds you can afford to lose, check every transaction before signing, and never share your seed phrase.
        Nothing on NEREO is financial advice.
      </P>
    </Card>
  );
}

const PAGES = {
  terms: { label: 'Legal', title: 'Terms of Use', body: <Terms /> },
  privacy: { label: 'Legal', title: 'Privacy Policy', body: <Privacy /> },
  risk: { label: 'Legal', title: 'Risk Disclosure', body: <Risk /> },
};

export default function LegalPage({ page }: { page: keyof typeof PAGES }) {
  const p = PAGES[page];
  return (
    <SimplePage label={p.label} title={p.title} intro={`Last updated ${UPDATED}`}>
      {p.body}
    </SimplePage>
  );
}
