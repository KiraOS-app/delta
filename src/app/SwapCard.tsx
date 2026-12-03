import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Check, ChevronDown, Settings2 } from 'lucide-react';
import { RATES, SWAP_FEE_BPS, SWAP_ROUTER, TOKENS } from './config';
import type { Wallet } from './useWallet';

type FromToken = 'USDC' | 'RIVR';
const FROM: FromToken[] = ['USDC', 'RIVR'];
const SLIPPAGES = [0.1, 0.5, 1];

const fmt = (n: number) =>
  n.toLocaleString('en-US', { maximumFractionDigits: n < 1 ? 6 : 4 });

function TokenBadge({ symbol }: { symbol: string }) {
  const color =
    symbol === 'USDC' ? 'bg-[#2775CA]' : symbol === 'RIVR' ? 'bg-[#D4A64A]' : 'bg-linear-to-br from-[#0E6BC2] to-[#3FC6EA]';
  return (
    <span className={`flex items-center justify-center w-7 h-7 rounded-full text-[10px] text-white ${color}`}>
      {symbol === 'rUSD' ? 'r$' : symbol === 'USDC' ? '$' : 'R'}
    </span>
  );
}

export default function SwapCard({ wallet }: { wallet: Wallet }) {
  const [from, setFrom] = useState<FromToken>('USDC');
  const [amount, setAmount] = useState('');
  const [pick, setPick] = useState(false);
  const [settings, setSettings] = useState(false);
  const [slippage, setSlippage] = useState(0.5);
  const pickRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (pickRef.current && !pickRef.current.contains(e.target as Node)) setPick(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const value = Number(amount);
  const valid = amount !== '' && Number.isFinite(value) && value > 0;
  const rate = RATES[from];
  const fee = valid && rate ? value * rate * (SWAP_FEE_BPS / 10_000) : 0;
  const out = valid && rate ? value * rate - fee : null;
  const minOut = out !== null ? out * (1 - slippage / 100) : null;

  const connected = wallet.step === 'verified' && !!wallet.address;
  const busy = wallet.step === 'connecting' || wallet.step === 'signing';

  let cta: { label: string; disabled: boolean; onClick?: () => void };
  if (!connected) cta = { label: busy ? 'Verify in wallet…' : 'Connect Wallet', disabled: busy, onClick: wallet.connect };
  else if (wallet.wrongChain) cta = { label: 'Switch to Elysium', disabled: false, onClick: wallet.switchToElysium };
  else if (!valid) cta = { label: 'Enter an amount', disabled: true };
  else if (rate === null) cta = { label: `${from} price not available yet`, disabled: true };
  else if (!SWAP_ROUTER) cta = { label: 'Swap opens at launch', disabled: true };
  else cta = { label: `Swap ${from} → rUSD`, disabled: false };

  return (
    <div className="rounded-[2rem] bg-white p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      <div className="flex items-center justify-between px-4 pt-3 pb-4">
        <h1 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">Swap to rUSD</h1>
        <button
          type="button"
          onClick={() => setSettings((v) => !v)}
          aria-label="Slippage settings"
          className="flex items-center justify-center w-10 h-10 rounded-full text-[#4A6585] hover:bg-[#EEF5FB]"
        >
          <Settings2 className="w-5 h-5" />
        </button>
      </div>

      {settings && (
        <div className="mx-1 mb-3 flex items-center justify-between rounded-2xl bg-[#EEF5FB] px-4 py-3 text-sm">
          <span className="text-[#4A6585]">Max slippage</span>
          <div className="flex gap-1">
            {SLIPPAGES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSlippage(s)}
                className={`rounded-full px-3 py-1.5 ${slippage === s ? 'bg-[#8EE8F0] text-[#0B2A4A]' : 'text-[#0B2A4A] hover:bg-white'}`}
              >
                {s}%
              </button>
            ))}
          </div>
        </div>
      )}

      {/* From */}
      <div className="rounded-[1.5rem] bg-[#EEF5FB] p-5">
        <div className="flex items-center justify-between text-sm text-[#4A6585]">
          <span>You pay</span>
          <span>Balance: —</span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <input
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              const v = e.target.value.replace(',', '.');
              if (/^\d*\.?\d*$/.test(v)) setAmount(v);
            }}
            className="w-full min-w-0 bg-transparent text-3xl md:text-4xl text-[#0B2A4A] outline-none placeholder:text-[#4A6585]/40"
            aria-label={`Amount of ${from}`}
          />
          <div className="relative" ref={pickRef}>
            <button
              type="button"
              onClick={() => setPick((p) => !p)}
              className="flex items-center gap-2 rounded-full bg-white pl-1.5 pr-3 py-1.5 text-[#0B2A4A] shadow-sm hover:shadow"
            >
              <TokenBadge symbol={from} />
              {from}
              <ChevronDown className="w-4 h-4 text-[#4A6585]" />
            </button>
            {pick && (
              <ul className="absolute right-0 z-10 mt-2 w-60 rounded-2xl bg-white p-2 shadow-lg border border-[rgba(11,42,74,0.08)]">
                {FROM.map((t) => (
                  <li key={t}>
                    <button
                      type="button"
                      onClick={() => {
                        setFrom(t);
                        setPick(false);
                      }}
                      className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[#EEF5FB]"
                    >
                      <TokenBadge symbol={t} />
                      <span className="flex-1">
                        <span className="block text-sm text-[#0B2A4A]">{t}</span>
                        <span className="block text-xs text-[#4A6585]">{TOKENS[t].name}</span>
                      </span>
                      {from === t && <Check className="w-4 h-4 text-[#0E6BC2]" />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="relative h-2">
        <div className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-10 h-10 rounded-xl bg-white border-4 border-white shadow-sm text-[#0E6BC2]">
          <ArrowDown className="w-4 h-4" />
        </div>
      </div>

      {/* To */}
      <div className="rounded-[1.5rem] bg-[#EEF5FB] p-5">
        <div className="flex items-center justify-between text-sm text-[#4A6585]">
          <span>You receive</span>
          <span>Balance: —</span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <span className={`w-full text-3xl md:text-4xl truncate ${out !== null ? 'text-[#0B2A4A]' : 'text-[#4A6585]/40'}`}>
            {out !== null ? fmt(out) : '0.00'}
          </span>
          <span className="flex items-center gap-2 rounded-full bg-white pl-1.5 pr-3 py-1.5 text-[#0B2A4A] shadow-sm">
            <TokenBadge symbol="rUSD" />
            rUSD
          </span>
        </div>
      </div>

      {/* Details */}
      <dl className="px-4 py-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Rate</dt>
          <dd className="text-[#0B2A4A]">{rate ? `1 ${from} = ${fmt(rate)} rUSD` : 'Not available yet'}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Fee</dt>
          <dd className="text-[#0B2A4A]">{SWAP_FEE_BPS / 100}%{fee > 0 ? ` · ${fmt(fee)} rUSD` : ''}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Minimum received</dt>
          <dd className="text-[#0B2A4A]">{minOut !== null ? `${fmt(minOut)} rUSD` : '—'}</dd>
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
