import { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import type { Wallet } from './useWallet';
import { useTermStake, type TermStakeState } from './useTermStake';
import { fmt18, to18 } from './vault';
import { DEFAULT_TERMS, days, fmtDate, interestFor, pct, type Term } from './termstake';
import { LegacyVaults, StakePositions } from './StakePositions';

const NAMES: Record<number, { name: string; blurb: string }> = {
  7: { name: 'nUSD 7-Day Vault', blurb: 'Short lock, fixed rate. Your nUSD and interest come back after 7 days.' },
  30: { name: 'nUSD 30-Day Vault', blurb: 'Lock for 30 days for a higher fixed rate. Principal and interest unlock together.' },
};

function TermCard({ t, s, wallet, i }: { t: Term; s: TermStakeState; wallet: Wallet; i: number }) {
  const [amount, setAmount] = useState('');
  const d = days(t.duration);
  const meta = NAMES[d] ?? { name: `nUSD ${d}-Day Vault`, blurb: `Fixed rate for ${d} days.` };
  const units = to18(amount);
  const valid = !!units && units > BigInt(0);
  const connected = wallet.step === 'verified' && !!wallet.address;
  const busy = wallet.step === 'connecting' || wallet.step === 'signing';

  let cta: { label: string; disabled: boolean; onClick?: () => void };
  if (!connected) cta = { label: busy ? 'Verify in wallet…' : 'Connect Wallet', disabled: busy, onClick: wallet.connect };
  else if (wallet.wrongChain) cta = { label: 'Switch to Elysium', disabled: false, onClick: wallet.switchToElysium };
  else if (!s.live) cta = { label: 'Opens at launch', disabled: true };
  else if (s.run.state === 'working') cta = { label: s.run.msg ?? 'Working…', disabled: true };
  else if (s.stats?.paused) cta = { label: 'Paused', disabled: true };
  else if (!valid) cta = { label: 'Enter an amount', disabled: true };
  else if (s.balance !== null && units! > s.balance) cta = { label: 'Not enough nUSD', disabled: true };
  else if (units! > t.capacity) cta = { label: `Max ${fmt18(t.capacity)} now`, disabled: true };
  else
    cta = {
      label: 'Deposit nUSD',
      disabled: false,
      onClick: async () => {
        if (await s.stake(t.id, units!)) setAmount('');
      },
    };

  const mine = (s.positions ?? []).filter((p) => !p.closed && p.termId === t.id).reduce((a, p) => a + p.amount, BigInt(0));

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-[2rem] bg-white p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src="/tokens/nusd.png" alt="nUSD" className="w-11 h-11 rounded-full object-cover shrink-0" />
          <div>
            <h2 className="text-xl tracking-[-0.01em] text-[#0B2A4A]">{meta.name}</h2>
            <p className="text-sm text-[#4A6585]">Fixed rate · {d}-day lock</p>
          </div>
        </div>
      </div>

      <p className="mt-4 text-[#4A6585] leading-relaxed">{meta.blurb}</p>

      <dl className="mt-6 grid grid-cols-3 gap-2">
        {[
          ['Fixed APY', pct(t.aprBps)],
          ['Earn on 1,000', `${fmt18(interestFor(BigInt(1000) * BigInt(10) ** BigInt(18), t), 2)}`],
          ['Your deposit', s.positions ? fmt18(mine) : '—'],
        ].map(([k, val]) => (
          <div key={k} className="rounded-2xl bg-[#EEF5FB] px-3 py-3">
            <dt className="text-xs text-[#4A6585]">{k}</dt>
            <dd className="mt-1 text-[#0B2A4A] whitespace-nowrap">{val}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex items-center justify-between text-sm text-[#4A6585]">
        <span>{valid ? `Earn ${fmt18(interestFor(units!, t), 4)} nUSD · unlocks ${fmtDate(s.now + t.duration)}` : ' '}</span>
        <button
          type="button"
          disabled={s.balance === null}
          onClick={() => s.balance !== null && setAmount(fmt18(s.balance, 18).replace(/,/g, '').replace(/\.?0+$/, ''))}
          className="hover:text-[#0B2A4A] whitespace-nowrap"
        >
          Wallet: {s.balance !== null ? fmt18(s.balance) : '—'}
        </button>
      </div>

      <div className="mt-3 flex flex-col sm:flex-row gap-2">
        <div className="flex flex-1 items-center rounded-full bg-[#EEF5FB] pl-5 pr-2">
          <input
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              const val = e.target.value.replace(',', '.');
              if (/^\d*\.?\d*$/.test(val)) setAmount(val);
            }}
            aria-label={`Amount of nUSD for ${meta.name}`}
            className="w-full min-w-0 bg-transparent py-3 text-[#0B2A4A] outline-none placeholder:text-[#4A6585]/40"
          />
          <span className="text-sm text-[#4A6585]">nUSD</span>
        </div>
        <button
          type="button"
          disabled={cta.disabled}
          onClick={cta.onClick}
          className="rounded-full bg-[#8EE8F0] px-6 py-3 text-[#0B2A4A] transition-colors hover:bg-[#6FDCE8] disabled:bg-[#EEF5FB] disabled:text-[#4A6585] disabled:cursor-not-allowed whitespace-nowrap"
        >
          {cta.label}
        </button>
      </div>
    </motion.article>
  );
}

export default function VaultPanel({ wallet }: { wallet: Wallet }) {
  const s = useTermStake(wallet);
  const terms = (s.stats?.terms ?? DEFAULT_TERMS).filter((t) => t.active);
  return (
    <div className="space-y-4">
      <div className="px-2 pb-2">
        <h1 className="text-3xl md:text-4xl tracking-[-0.02em] text-[#0B2A4A]">Smart Vaults</h1>
        <p className="mt-2 text-[#4A6585]">Lock nUSD for a fixed term at a fixed rate. Interest is set aside the moment you deposit.</p>
        <p className="mt-3 inline-flex items-center gap-2 text-sm text-[#4A6585]">
          <ShieldCheck className="w-4 h-4 text-[#0E6BC2]" />
          {s.live ? 'Every deposit’s interest is reserved in full before it is accepted.' : 'Vaults are not live yet — deposits open once the contract launches.'}
        </p>
      </div>
      {terms.map((t, i) => (
        <TermCard key={t.id} t={t} s={s} wallet={wallet} i={i} />
      ))}
      {(s.run.state === 'error' || s.run.state === 'done') && (
        <p className={`px-2 text-sm ${s.run.state === 'error' ? 'text-rose-600' : 'text-emerald-700'}`}>{s.run.msg}</p>
      )}
      <StakePositions s={s} />
      <LegacyVaults wallet={wallet} />
    </div>
  );
}
