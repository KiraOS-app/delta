import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { TOKENS } from './config';
import type { Wallet } from './useWallet';
import TokenIcon from './TokenIcon';
import { useTermStake } from './useTermStake';
import { fmt18, to18 } from './vault';
import { DEFAULT_TERMS, days, fmtDate, interestFor, pct } from './termstake';
import { LegacyVaults, StakePositions } from './StakePositions';

type StakeToken = 'nUSD' | 'NEREO';
const OPTIONS: StakeToken[] = ['nUSD', 'NEREO'];

export default function StakeCard({ wallet }: { wallet: Wallet }) {
  const [token, setToken] = useState<StakeToken>('nUSD');
  const [termId, setTermId] = useState(0);
  const [amount, setAmount] = useState('');
  const [pick, setPick] = useState(false);
  const pickRef = useRef<HTMLDivElement>(null);
  const s = useTermStake(wallet);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (pickRef.current && !pickRef.current.contains(e.target as Node)) setPick(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const terms = (s.stats?.terms ?? DEFAULT_TERMS).filter((t) => t.active);
  const term = terms.find((t) => t.id === termId) ?? terms[0];
  const live = token === 'nUSD' && s.live;
  const units = to18(amount);
  const valid = !!units && units > BigInt(0);
  const earn = valid && term ? interestFor(units!, term) : null;
  const working = s.run.state === 'working';

  const connected = wallet.step === 'verified' && !!wallet.address;
  const busy = wallet.step === 'connecting' || wallet.step === 'signing';

  let cta: { label: string; disabled: boolean; onClick?: () => void };
  if (!connected) cta = { label: busy ? 'Verify in wallet…' : 'Connect Wallet', disabled: busy, onClick: wallet.connect };
  else if (wallet.wrongChain) cta = { label: 'Switch to Elysium', disabled: false, onClick: wallet.switchToElysium };
  else if (!live) cta = { label: token === 'NEREO' ? '$NEREO staking opens with the $NEREO token' : 'Staking opens at launch', disabled: true };
  else if (working) cta = { label: s.run.msg ?? 'Working…', disabled: true };
  else if (s.stats?.paused) cta = { label: 'Staking paused', disabled: true };
  else if (!valid || !term) cta = { label: 'Enter an amount', disabled: true };
  else if (s.balance !== null && units! > s.balance) cta = { label: 'Not enough nUSD', disabled: true };
  else if (units! > term.capacity) cta = { label: `Max ${fmt18(term.capacity)} nUSD right now`, disabled: true };
  else
    cta = {
      label: `Stake for ${days(term.duration)} days`,
      disabled: false,
      onClick: async () => {
        if (await s.stake(term.id, units!)) setAmount('');
      },
    };

  return (
    <div className="rounded-[2rem] bg-white p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      <div className="px-4 pt-3 pb-4">
        <h1 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">Stake</h1>
      </div>

      {token === 'nUSD' && terms.length > 0 && (
        <div className="mb-2 grid grid-cols-2 gap-2">
          {terms.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTermId(t.id)}
              className={`rounded-[1.25rem] px-4 py-3 text-left transition-colors ${
                term?.id === t.id ? 'bg-[#0B2A4A] text-white' : 'bg-[#EEF5FB] text-[#0B2A4A]'
              }`}
            >
              <span className="block text-sm opacity-80">{days(t.duration)} days</span>
              <span className="block text-xl">{pct(t.aprBps)}</span>
            </button>
          ))}
        </div>
      )}

      <div className="rounded-[1.5rem] bg-[#EEF5FB] p-5">
        <div className="flex items-center justify-between text-sm text-[#4A6585]">
          <span>You stake</span>
          <button
            type="button"
            disabled={!live || s.balance === null}
            onClick={() => s.balance !== null && setAmount(fmt18(s.balance, 18).replace(/,/g, '').replace(/\.?0+$/, ''))}
            className="hover:text-[#0B2A4A] disabled:hover:text-[#4A6585]"
          >
            Wallet: {live && s.balance !== null ? fmt18(s.balance) : '—'}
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
          <dt className="text-[#4A6585]">Fixed APY</dt>
          <dd className="text-[#0B2A4A]">{live && term ? pct(term.aprBps) : 'Not available yet'}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Lock period</dt>
          <dd className="text-[#0B2A4A]">{live && term ? `${days(term.duration)} days` : '—'}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">You earn</dt>
          <dd className="text-[#0B2A4A]">{earn !== null ? `${fmt18(earn, 4)} nUSD` : '—'}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Unlocks</dt>
          <dd className="text-[#0B2A4A]">{live && term ? fmtDate(s.now + term.duration) : '—'}</dd>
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
      {live && (s.run.state === 'error' || s.run.state === 'done') && (
        <p className={`px-4 pt-3 text-sm ${s.run.state === 'error' ? 'text-rose-600' : 'text-emerald-700'}`}>{s.run.msg}</p>
      )}

      {token === 'nUSD' && <StakePositions s={s} />}
      {token === 'nUSD' && <LegacyVaults wallet={wallet} />}

      {live && (
        <p className="px-4 pt-3 pb-1 text-xs text-[#4A6585] leading-relaxed">
          Your interest is fixed and set aside the moment you stake. Principal and interest unlock together at the
          end of the term; interest stops after that.
        </p>
      )}
    </div>
  );
}
