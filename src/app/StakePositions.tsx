import { VAULTS } from './config';
import type { Wallet } from './useWallet';
import { useVault } from './useVault';
import { fmt18 } from './vault';
import { days, fmtDate, pct } from './termstake';
import type { TermStakeState } from './useTermStake';

/** The wallet's fixed-rate positions, with Withdraw once matured. */
export function StakePositions({ s }: { s: TermStakeState }) {
  const open = (s.positions ?? []).filter((p) => !p.closed);
  if (!open.length) return null;
  const working = s.run.state === 'working';
  return (
    <div className="mt-2 rounded-[1.5rem] bg-[#EEF5FB] p-4">
      <p className="px-1 text-sm text-[#4A6585]">Your stakes</p>
      <ul className="mt-2 space-y-2">
        {open.map((p) => {
          const matured = s.now >= p.end;
          const progress = Math.min(1, Math.max(0, (s.now - p.start) / (p.end - p.start || 1)));
          return (
            <li key={p.id} className="rounded-2xl bg-white px-4 py-3">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-[#0B2A4A]">
                  {fmt18(p.amount)} nUSD · {days(p.end - p.start)} days · {pct(p.aprBps)}
                </span>
                <span className="text-emerald-700 whitespace-nowrap">+{fmt18(p.interest, 4)}</span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-[#EEF5FB] overflow-hidden">
                <div className="h-full bg-[#8EE8F0]" style={{ width: `${progress * 100}%` }} />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-[#4A6585]">
                <span>{matured ? 'Matured' : `Unlocks ${fmtDate(p.end)}`}</span>
                {matured && (
                  <button
                    type="button"
                    disabled={working}
                    onClick={() => s.withdraw(p.id)}
                    className="rounded-full bg-[#8EE8F0] px-4 py-1.5 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] disabled:opacity-50"
                  >
                    Withdraw {fmt18(p.amount + p.interest, 4)}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function LegacyRow({ v, wallet }: { v: (typeof VAULTS)[number]; wallet: Wallet }) {
  const vault = useVault(v.address, wallet);
  const pos = vault.pos;
  if (!pos || pos.shares === BigInt(0)) return null;
  const working = vault.run.state === 'working';
  return (
    <li className="rounded-2xl bg-white px-4 py-3 text-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[#0B2A4A]">
          {v.name} (old): {fmt18(pos.assets, 4)} nUSD
        </span>
        {vault.locked ? (
          <span className="text-xs text-[#4A6585]">Unlocks {fmtDate(pos.unlocksAt)}</span>
        ) : (
          <button
            type="button"
            disabled={working}
            onClick={() => vault.withdraw(pos.assets)}
            className="rounded-full bg-[#8EE8F0] px-4 py-1.5 text-[#0B2A4A] hover:bg-[#6FDCE8] disabled:opacity-50"
          >
            {working ? 'Withdrawing…' : 'Withdraw all'}
          </button>
        )}
      </div>
      {vault.run.state === 'error' && <p className="mt-1 text-rose-600">{vault.run.msg}</p>}
    </li>
  );
}

/** Balances still in the retired vaults (withdraw-only). Renders nothing when empty. */
export function LegacyVaults({ wallet }: { wallet: Wallet }) {
  if (wallet.step !== 'verified') return null;
  return (
    <ul className="mt-2 space-y-2 empty:hidden">
      {VAULTS.filter((v) => v.address).map((v) => (
        <LegacyRow key={v.id} v={v} wallet={wallet} />
      ))}
    </ul>
  );
}
