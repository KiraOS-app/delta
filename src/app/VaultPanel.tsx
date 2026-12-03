import { useState } from 'react';
import { motion } from 'motion/react';
import { Layers, ShieldCheck } from 'lucide-react';
import { VAULTS, type Vault } from './config';
import type { Wallet } from './useWallet';
import { useVault } from './useVault';
import { fmt18, to18 } from './vault';

const riskColor: Record<Vault['risk'], string> = {
  Low: 'bg-emerald-50 text-emerald-700',
  Medium: 'bg-amber-50 text-amber-700',
  High: 'bg-rose-50 text-rose-700',
};

function VaultCard({ v, wallet, i }: { v: Vault; wallet: Wallet; i: number }) {
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<'Deposit' | 'Withdraw'>('Deposit');
  const vault = useVault(v.address, wallet);
  const { stats, pos } = vault;
  const connected = wallet.step === 'verified' && !!wallet.address;
  const busy = wallet.step === 'connecting' || wallet.step === 'signing';
  const units = to18(amount);
  const valid = !!units && units > BigInt(0);
  const max = mode === 'Deposit' ? pos?.wallet : pos?.assets;
  const unlockDate = pos && vault.locked ? new Date(pos.unlocksAt * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : null;

  let cta: { label: string; disabled: boolean; onClick?: () => void };
  if (!connected) cta = { label: busy ? 'Verify in wallet…' : 'Connect Wallet', disabled: busy, onClick: wallet.connect };
  else if (wallet.wrongChain) cta = { label: 'Switch to Elysium', disabled: false, onClick: wallet.switchToElysium };
  else if (!v.address) cta = { label: 'Opens at launch', disabled: true };
  else if (vault.run.state === 'working') cta = { label: vault.run.msg ?? 'Working…', disabled: true };
  else if (mode === 'Withdraw' && unlockDate) cta = { label: `Locked until ${unlockDate}`, disabled: true };
  else if (!valid) cta = { label: 'Enter an amount', disabled: true };
  else if (max !== undefined && units! > max) cta = { label: 'Not enough nUSD', disabled: true };
  else if (mode === 'Deposit' && stats?.paused) cta = { label: 'Deposits paused', disabled: true };
  else
    cta = {
      label: `${mode} nUSD`,
      disabled: false,
      onClick: async () => {
        const ok = mode === 'Deposit' ? await vault.deposit(units!) : await vault.withdraw(units!);
        if (ok) setAmount('');
      },
    };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-[2rem] bg-white p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-11 h-11 rounded-2xl bg-linear-to-br from-[#0B2A4A] to-[#0E6BC2] text-[#8EE8F0]">
            <Layers className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-xl tracking-[-0.01em] text-[#0B2A4A]">{v.name}</h2>
            <p className="text-sm text-[#4A6585]">Deposit {v.asset}</p>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs ${riskColor[v.risk]}`}>{v.risk} risk</span>
      </div>

      <p className="mt-4 text-[#4A6585] leading-relaxed">{v.description}</p>

      <dl className="mt-6 grid grid-cols-3 gap-2">
        {[
          ['APY', stats?.apy != null ? `${stats.apy.toFixed(2)}%` : '—'],
          ['TVL', stats ? `${fmt18(stats.tvl)}` : '—'],
          ['Your deposit', pos ? fmt18(pos.assets) : '—'],
        ].map(([k, val]) => (
          <div key={k} className="rounded-2xl bg-[#EEF5FB] px-3 py-3">
            <dt className="text-xs text-[#4A6585]">{k}</dt>
            <dd className="mt-1 text-[#0B2A4A] whitespace-nowrap">{val}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex items-center justify-between text-sm">
        <div className="flex rounded-full bg-[#EEF5FB] p-1">
          {(['Deposit', 'Withdraw'] as const).map((m) => (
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
        <button
          type="button"
          disabled={max === undefined}
          onClick={() => max !== undefined && setAmount(fmt18(max, 18).replace(/,/g, '').replace(/\.?0+$/, ''))}
          className="text-[#4A6585] hover:text-[#0B2A4A]"
        >
          {mode === 'Deposit' ? 'Wallet' : 'Deposited'}: {max !== undefined ? fmt18(max) : '—'}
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
            aria-label={`Amount of nUSD to ${mode.toLowerCase()}`}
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
      {(vault.run.state === 'error' || vault.run.state === 'done') && (
        <p className={`mt-3 text-sm ${vault.run.state === 'error' ? 'text-rose-600' : 'text-emerald-700'}`}>{vault.run.msg}</p>
      )}
      {v.lockDays > 0 && (
        <p className="mt-3 text-xs text-[#4A6585]">
          Each deposit restarts your {v.lockDays}-day lock. {v.symbol} shares can't be transferred.
        </p>
      )}
    </motion.article>
  );
}

export default function VaultPanel({ wallet }: { wallet: Wallet }) {
  return (
    <div className="space-y-4">
      <div className="px-2 pb-2">
        <h1 className="text-3xl md:text-4xl tracking-[-0.02em] text-[#0B2A4A]">Smart Vaults</h1>
        <p className="mt-2 text-[#4A6585]">Put nUSD to work. Pick a vault, deposit, and earn on Elysium.</p>
        <p className="mt-3 inline-flex items-center gap-2 text-sm text-[#4A6585]">
          <ShieldCheck className="w-4 h-4 text-[#0E6BC2]" />
          {VAULTS.some((v) => v.address)
            ? 'APY counts only nUSD rewards streaming into each vault right now. Withdrawals can never be paused.'
            : 'Vaults are not live yet — TVL and deposits appear once contracts launch.'}
        </p>
      </div>
      {VAULTS.map((v, i) => (
        <VaultCard key={v.id} v={v} wallet={wallet} i={i} />
      ))}
    </div>
  );
}
