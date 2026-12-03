import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { STAKING, TOKENS } from './config';
import type { Wallet } from './useWallet';
import TokenIcon from './TokenIcon';
import { useVault } from './useVault';
import { fmt18, to18 } from './vault';

type StakeToken = 'nUSD' | 'NRO';
const OPTIONS: StakeToken[] = ['nUSD', 'NRO'];


export default function StakeCard({ wallet }: { wallet: Wallet }) {
  const [mode, setMode] = useState<'Stake' | 'Unstake'>('Stake');
  const [token, setToken] = useState<StakeToken>('nUSD');
  const [amount, setAmount] = useState('');
  const [pick, setPick] = useState(false);
  const pickRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (pickRef.current && !pickRef.current.contains(e.target as Node)) setPick(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const pool = STAKING[token];
  const v = useVault(STAKING.nUSD.address, wallet);
  const live = token === 'nUSD' && !!pool.address;
  const units = to18(amount);
  const valid = !!units && units > BigInt(0);
  const apy = live ? v.stats?.apy ?? null : null;
  const yearly = valid && apy !== null ? (Number(amount) * apy) / 100 : null;
  const max = mode === 'Stake' ? v.pos?.wallet : v.pos?.assets;
  const working = v.run.state === 'working';

  const connected = wallet.step === 'verified' && !!wallet.address;
  const busy = wallet.step === 'connecting' || wallet.step === 'signing';

  let cta: { label: string; disabled: boolean; onClick?: () => void };
  if (!connected) cta = { label: busy ? 'Verify in wallet…' : 'Connect Wallet', disabled: busy, onClick: wallet.connect };
  else if (wallet.wrongChain) cta = { label: 'Switch to Elysium', disabled: false, onClick: wallet.switchToElysium };
  else if (!live) cta = { label: token === 'NRO' ? 'NRO staking opens with the NRO token' : 'Staking opens at launch', disabled: true };
  else if (working) cta = { label: v.run.msg ?? 'Working…', disabled: true };
  else if (!valid) cta = { label: 'Enter an amount', disabled: true };
  else if (max !== undefined && units! > max) cta = { label: `Not enough ${mode === 'Stake' ? 'nUSD' : 'staked nUSD'}`, disabled: true };
  else if (mode === 'Stake' && v.stats?.paused) cta = { label: 'Deposits paused', disabled: true };
  else
    cta = {
      label: `${mode} nUSD`,
      disabled: false,
      onClick: async () => {
        const ok = mode === 'Stake' ? await v.deposit(units!) : await v.withdraw(units!);
        if (ok) setAmount('');
      },
    };

  return (
    <div className="rounded-[2rem] bg-white p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      <div className="flex items-center justify-between px-4 pt-3 pb-4">
        <h1 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">Stake</h1>
        <div className="flex rounded-full bg-[#EEF5FB] p-1 text-sm">
          {(['Stake', 'Unstake'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full px-4 py-1.5 ${mode === m ? 'bg-white text-[#0B2A4A] shadow-sm' : 'text-[#4A6585]'}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[1.5rem] bg-[#EEF5FB] p-5">
        <div className="flex items-center justify-between text-sm text-[#4A6585]">
          <span>{mode === 'Stake' ? 'You stake' : 'You unstake'}</span>
          <button
            type="button"
            disabled={!live || max === undefined}
            onClick={() => max !== undefined && setAmount(fmt18(max, 18).replace(/,/g, '').replace(/\.?0+$/, ''))}
            className="hover:text-[#0B2A4A] disabled:hover:text-[#4A6585]"
          >
            {mode === 'Stake' ? 'Wallet' : 'Staked'}: {live && max !== undefined ? fmt18(max) : '—'}
          </button>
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
            aria-label={`Amount of ${token}`}
            className="w-full min-w-0 bg-transparent text-3xl md:text-4xl text-[#0B2A4A] outline-none placeholder:text-[#4A6585]/40"
          />
          <div className="relative shrink-0" ref={pickRef}>
            <button
              type="button"
              onClick={() => setPick((p) => !p)}
              className="flex items-center gap-2 rounded-full bg-white pl-1.5 pr-3 py-1.5 text-[#0B2A4A] shadow-sm hover:shadow whitespace-nowrap"
            >
              <TokenIcon symbol={token} />
              {token}
              <ChevronDown className="w-4 h-4 text-[#4A6585]" />
            </button>
            {pick && (
              <ul className="absolute right-0 z-10 mt-2 w-60 rounded-2xl bg-white p-2 shadow-lg border border-[rgba(11,42,74,0.08)]">
                {OPTIONS.map((t) => (
                  <li key={t}>
                    <button
                      type="button"
                      onClick={() => {
                        setToken(t);
                        setPick(false);
                      }}
                      className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[#EEF5FB]"
                    >
                      <TokenIcon symbol={t} />
                      <span className="flex-1">
                        <span className="block text-sm text-[#0B2A4A]">{t}</span>
                        <span className="block text-xs text-[#4A6585]">{TOKENS[t].name}</span>
                      </span>
                      {token === t && <Check className="w-4 h-4 text-[#0B2A4A]" />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <dl className="px-4 py-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">APY</dt>
          <dd className="text-[#0B2A4A]">{apy !== null ? `${apy.toFixed(2)}%` : live ? 'No rewards streaming yet' : 'Not available yet'}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Rewards paid in</dt>
          <dd className="text-[#0B2A4A]">{pool.reward}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Lock period</dt>
          <dd className="text-[#0B2A4A]">{pool.lockDays ? `${pool.lockDays} days` : 'None'}</dd>
        </div>
        {mode === 'Stake' && (
          <div className="flex justify-between">
            <dt className="text-[#4A6585]">Est. yearly rewards</dt>
            <dd className="text-[#0B2A4A]">
              {yearly !== null ? `${yearly.toLocaleString('en-US', { maximumFractionDigits: 4 })} ${pool.reward}` : '—'}
            </dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Your stake</dt>
          <dd className="text-[#0B2A4A]">{live && v.pos ? `${fmt18(v.pos.assets, 4)} nUSD` : '—'}</dd>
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
      {live && (v.run.state === 'error' || v.run.state === 'done') && (
        <p className={`px-4 pt-3 text-sm ${v.run.state === 'error' ? 'text-rose-600' : 'text-emerald-700'}`}>{v.run.msg}</p>
      )}
      {live && (
        <p className="px-4 pt-3 pb-1 text-xs text-[#4A6585] leading-relaxed">
          Staked nUSD earns only from nUSD rewards the treasury streams into the vault over 7 days. Your
          stake grows as they vest; rewards are included when you unstake.
        </p>
      )}
    </div>
  );
}
