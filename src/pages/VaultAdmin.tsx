import { useState } from 'react';
import { VAULTS, TOKENS } from '../app/config';
import { approveData, waitForTx } from '../app/montra';
import { allowance } from '../app/nusd';
import { getProvider, type Wallet } from '../app/useWallet';
import { useVault } from '../app/useVault';
import { addRewardsData, fmt18, setDepositsPausedData, to18 } from '../app/vault';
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
      <h2 className="text-xl text-[#0B2A4A]">Vaults</h2>
      <p className="mt-1 text-sm text-[#4A6585]">
        Rewards are nUSD you send in; each top-up vests over 7 days and sets the APY shown in the app.
      </p>
      <ul className="mt-4 space-y-3">
        {live.map((v) => (
          <VaultRow key={v.id} v={v} wallet={wallet} isOwner={!!me && owners[v.address.toLowerCase()] === me} />
        ))}
      </ul>
    </Card>
  );
}
