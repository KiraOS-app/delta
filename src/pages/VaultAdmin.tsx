import { useState } from 'react';
import { VAULTS, TOKENS } from '../app/config';
import { approveData, waitForTx } from '../app/montra';
import { allowance } from '../app/nusd';
import { getProvider, type Wallet } from '../app/useWallet';
import { useVault } from '../app/useVault';
import { addRewardsData, depositData, fmt18, setDepositsPausedData, to18 } from '../app/vault';
import { Card } from './SimplePage';

/** Owner tools for one vault: stream nUSD rewards in, pause/unpause new deposits. */
function VaultRow({ v, wallet, isOwner }: { v: (typeof VAULTS)[number]; wallet: Wallet; isOwner: boolean }) {
  const vault = useVault(v.address, wallet);
  const [amount, setAmount] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const units = to18(amount);

  async function send(to: string, data: string) {
    const eth = getProvider();
    if (!eth || !wallet.address) throw new Error('Connect the owner wallet.');
    const h = (await eth.request({ method: 'eth_sendTransaction', params: [{ from: wallet.address, to, data }] })) as string;
    await waitForTx(h);
  }

  async function act(fn: () => Promise<void>, ok: string) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: ok });
      vault.refresh();
    } catch (e: any) {
      setMsg({ ok: false, text: e?.code === 4001 ? 'Request rejected in wallet.' : e?.message ?? 'Transaction failed.' });
    } finally {
      setBusy(false);
    }
  }

  const addRewards = () =>
    act(async () => {
      if (!units || !wallet.address) return;
      if ((await allowance(TOKENS.nUSD.address, wallet.address, v.address)) < units) {
        await send(TOKENS.nUSD.address, approveData(v.address, units));
      }
      await send(v.address, addRewardsData(units));
      setAmount('');
    }, 'Rewards added — they vest over the next 7 days.');

  const [rec, setRec] = useState('');
  const recUnits = to18(rec);
  // Owner re-enters a paused vault so unvested rewards flow back to them: unpause → deposit → pause, in one go.
  const recover = () =>
    act(async () => {
      if (!recUnits || !wallet.address || !vault.stats) return;
      const wasPaused = vault.stats.paused;
      if ((await allowance(TOKENS.nUSD.address, wallet.address, v.address)) < recUnits) {
        await send(TOKENS.nUSD.address, approveData(v.address, recUnits));
      }
      if (wasPaused) await send(v.address, setDepositsPausedData(false));
      await send(v.address, depositData(recUnits, wallet.address));
      if (wasPaused) await send(v.address, setDepositsPausedData(true));
      setRec('');
    }, 'Deposited and deposits paused again. Remaining rewards now vest to you.');

  const s = vault.stats;
  return (
    <li className="rounded-2xl bg-[#EEF5FB] px-4 py-4">
      <p className="text-[#0B2A4A]">
        {v.name} <span className="text-xs text-[#4A6585] break-all">{v.address}</span>
      </p>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
        {[
          ['TVL', s ? fmt18(s.tvl) : '…'],
          ['APY now', s ? (s.apy !== null ? `${s.apy.toFixed(2)}%` : 'none') : '…'],
          ['Deposits', s ? (s.paused ? 'Paused' : 'Open') : '…'],
        ].map(([k, val]) => (
          <div key={k}>
            <dt className="text-xs text-[#4A6585]">{k}</dt>
            <dd className="text-[#0B2A4A]">{val}</dd>
          </div>
        ))}
      </dl>
      {isOwner && (
        <div className="mt-4 space-y-2">
          <div className="flex gap-2">
            <input
              inputMode="decimal"
              placeholder="nUSD rewards"
              value={amount}
              onChange={(e) => /^\d*\.?\d*$/.test(e.target.value.replace(',', '.')) && setAmount(e.target.value.replace(',', '.'))}
              className="w-full min-w-0 rounded-full bg-white px-4 py-2.5 text-[#0B2A4A] outline-none"
            />
            <button
              type="button"
              disabled={busy || !units}
              onClick={addRewards}
              className="rounded-full bg-[#8EE8F0] px-4 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] disabled:opacity-50 whitespace-nowrap"
            >
              Add rewards
            </button>
          </div>
          <div className="flex gap-2">
            <input
              inputMode="decimal"
              placeholder="nUSD to deposit (owner)"
              value={rec}
              onChange={(e) => /^\d*\.?\d*$/.test(e.target.value.replace(',', '.')) && setRec(e.target.value.replace(',', '.'))}
              className="w-full min-w-0 rounded-full bg-white px-4 py-2.5 text-[#0B2A4A] outline-none"
            />
            <button
              type="button"
              disabled={busy || !recUnits}
              onClick={recover}
              className="rounded-full bg-[#0B2A4A] px-4 text-sm text-white disabled:opacity-50 whitespace-nowrap"
            >
              Deposit &amp; re-pause
            </button>
          </div>
          {vault.pos && vault.pos.shares > BigInt(0) && (
            <p className="text-sm text-[#4A6585]">Your balance here: {fmt18(vault.pos.assets, 4)} nUSD</p>
          )}
          <button
            type="button"
            disabled={busy || !s}
            onClick={() => act(() => send(v.address, setDepositsPausedData(!s!.paused)), s?.paused ? 'Deposits reopened.' : 'Deposits paused.')}
            className="w-full rounded-full bg-white py-2.5 text-sm text-[#0B2A4A] disabled:opacity-50"
          >
            {s?.paused ? 'Reopen deposits' : 'Pause new deposits'}
          </button>
        </div>
      )}
      {msg && <p className={`mt-2 text-sm ${msg.ok ? 'text-emerald-700' : 'text-rose-600'}`}>{msg.text}</p>}
    </li>
  );
}

export default function VaultAdmin({ wallet, owners }: { wallet: Wallet; owners: Record<string, string> }) {
  const live = VAULTS.filter((v) => v.address);
  if (!live.length) return null;
  const me = wallet.address?.toLowerCase();
  return (
    <Card>
      <h2 className="text-xl text-[#0B2A4A]">Old vaults</h2>
      <p className="mt-1 text-sm text-[#4A6585]">
        Retired: hidden from the app, still withdrawable. Keep new deposits paused.
      </p>
      <ul className="mt-4 space-y-3">
        {live.map((v) => (
          <VaultRow key={v.id} v={v} wallet={wallet} isOwner={!!me && owners[v.address.toLowerCase()] === me} />
        ))}
      </ul>
    </Card>
  );
}
