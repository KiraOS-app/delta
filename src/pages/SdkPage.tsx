import SimplePage, { Card, FollowX, Status } from './SimplePage';

const planned = [
  ['Swap', 'Quote and swap USDC / NEREO into nUSD, and trade Elysium tokens.'],
  ['Stake', 'Stake nUSD for 7 or 30 days, read rates, positions and withdraw matured stakes.'],
  ['Vaults', 'Read the fixed-term vaults, reward reserve and remaining capacity.'],
  ['Bridge', 'Quote and send funds between Elysium and other EVM chains.'],
];

export default function SdkPage() {
  return (
    <SimplePage
      label="SDK"
      title="NEREO SDK"
      intro="A TypeScript toolkit for building on NEREO: swap, stake, vaults and bridge from your own app or bot."
    >
      <Card>
        <Status>In development</Status>
        <p className="mt-4 text-[#4A6585] leading-relaxed">
          The SDK is not published yet. It will ship together with the NEREO contracts, so every method points at real,
          verified addresses on Elysium.
        </p>
      </Card>

      <Card>
        <h2 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">What it will cover</h2>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {planned.map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-[#EEF5FB] px-4 py-4">
              <p className="text-[#0B2A4A]">{k}</p>
              <p className="mt-1 text-sm text-[#4A6585] leading-relaxed">{v}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">Network</h2>
        <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            ['Chain', 'Elysium'],
            ['Chain ID', '99901'],
            ['Gas token', 'HYPE'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-[#EEF5FB] px-4 py-3">
              <dt className="text-xs text-[#4A6585]">{k}</dt>
              <dd className="mt-1 text-[#0B2A4A]">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-sm text-[#4A6585]">Release news and contract addresses will be posted on X and in the Docs.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <FollowX />
          <a href="/docs" className="inline-flex items-center rounded-full bg-[#8EE8F0] px-5 py-2.5 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] transition-colors">
            Read the Docs
          </a>
        </div>
      </Card>
    </SimplePage>
  );
}
