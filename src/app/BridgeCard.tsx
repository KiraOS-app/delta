import { useState } from 'react';
import { ArrowDown, ChevronDown } from 'lucide-react';
import { BRIDGE } from './config';
import type { Wallet } from './useWallet';

type Chain = (typeof BRIDGE.chains)[number];
type Token = (typeof BRIDGE.tokens)[number];

function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <span className="relative inline-flex">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="appearance-none rounded-full bg-white pl-4 pr-9 py-2 text-[#0B2A4A] shadow-sm outline-none cursor-pointer"
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4A6585]" />
    </span>
  );
}

export default function BridgeCard({ wallet }: { wallet: Wallet }) {
  const [from, setFrom] = useState<Chain>(BRIDGE.chains[0]);
  const [token, setToken] = useState<Token>('USDC');
  const [amount, setAmount] = useState('');

  const valid = Number(amount) > 0;
  const connected = wallet.step === 'verified' && !!wallet.address;
  const busy = wallet.step === 'connecting' || wallet.step === 'signing';

  let cta: { label: string; disabled: boolean; onClick?: () => void };
  if (!connected) cta = { label: busy ? 'Verify in wallet…' : 'Connect Wallet', disabled: busy, onClick: wallet.connect };
  else if (!valid) cta = { label: 'Enter an amount', disabled: true };
  else if (!BRIDGE.address) cta = { label: 'Bridge opens at launch', disabled: true };
  else cta = { label: `Bridge ${token} to Elysium`, disabled: false };

  return (
    <div className="rounded-[2rem] bg-white p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      <div className="px-4 pt-3 pb-4">
        <h1 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">Bridge to Elysium</h1>
        <p className="mt-1 text-sm text-[#4A6585]">Bring USDC or HYPE onto Elysium to use NEREO.</p>
      </div>

      <div className="rounded-[1.5rem] bg-[#EEF5FB] p-5">
        <div className="flex items-center justify-between gap-3 text-sm text-[#4A6585]">
          <span>From</span>
          <Select label="Source chain" value={from} options={BRIDGE.chains} onChange={setFrom} />
        </div>
        <div className="mt-4 flex items-center gap-3">
          <input
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              const v = e.target.value.replace(',', '.');
              if (/^\d*\.?\d*$/.test(v)) setAmount(v);
            }}
            aria-label={`Amount of ${token}`}
            className="w-full min-w-0 bg-transparent text-3xl md:text-4xl text-[#0B2A4A] outline-none placeholder:text-[#4A6585]/40"
          />
          <Select label="Token" value={token} options={BRIDGE.tokens} onChange={setToken} />
        </div>
      </div>

      <div className="relative h-2">
        <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-10 h-10 rounded-xl bg-white border-4 border-white shadow-sm text-[#0B2A4A]">
          <ArrowDown className="w-4 h-4" />
        </div>
      </div>

      <div className="rounded-[1.5rem] bg-[#EEF5FB] p-5">
        <div className="flex items-center justify-between text-sm text-[#4A6585]">
          <span>To</span>
          <span className="rounded-full bg-white px-4 py-2 text-[#0B2A4A] shadow-sm">Elysium</span>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className={`text-3xl md:text-4xl ${valid ? 'text-[#0B2A4A]' : 'text-[#4A6585]/40'}`}>
            {valid ? Number(amount).toLocaleString('en-US', { maximumFractionDigits: 6 }) : '0.00'}
          </span>
          <span className="text-[#0B2A4A]">{token}</span>
        </div>
      </div>

      <dl className="px-4 py-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Route</dt>
          <dd className="text-[#0B2A4A]">{from} → Elysium</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Bridge fee</dt>
          <dd className="text-[#0B2A4A]">Shown at launch</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Est. time</dt>
          <dd className="text-[#0B2A4A]">Shown at launch</dd>
        </div>
      </dl>

      <button
        type="button"
        disabled={cta.disabled}
        onClick={cta.onClick}
        className="w-full rounded-full bg-[#8EE8F0] py-4 text-[#0B2A4A] transition-colors hover:bg-[#6FDCE8] disabled:bg-[#EEF5FB] disabled:text-[#4A6585] disabled:cursor-not-allowed"
      >
        {cta.label}
      </button>
    </div>
  );
}
