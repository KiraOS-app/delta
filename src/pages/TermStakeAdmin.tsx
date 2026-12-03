import { useState } from 'react';
import { TERM_STAKE, TOKENS } from '../app/config';
import { approveData, waitForTx } from '../app/montra';
import { allowance } from '../app/nusd';
import { getProvider, type Wallet } from '../app/useWallet';
import { useTermStake } from '../app/useTermStake';
import { fmt18, to18 } from '../app/vault';
import { days, fundData, pct, setStakingPausedData, setTermData, withdrawReserveData } from '../app/termstake';
import { Card } from './SimplePage';

/** Owner tools for fixed-rate staking: fund the reward reserve, rates, pause. */
export default function TermStakeAdmin({ wallet, isOwner }: { wallet: Wallet; isOwner: boolean }) {
  const s = useTermStake(wallet);
  const [fund, setFund] = useState('');
  const [rates, setRates] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!TERM_STAKE) return null;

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
      s.refresh();
    } catch (e: any) {
      setMsg({ ok: false, text: e?.code === 4001 ? 'Request rejected in wallet.' : e?.message ?? 'Transaction failed.' });
    } finally {
      setBusy(false);
    }
  }

  const st = s.stats;
  const fundUnits = to18(fund);

  return (
    <Card>
      <h2 className="text-xl text-[#0B2A4A]">Fixed-rate staking</h2>
      <p className="mt-1 text-sm text-[#4A6585] break-all">{TERM_STAKE}</p>
      <p className="mt-2 text-sm text-[#4A6585]">
        Each stake reserves its full interest from the reward reserve. Keep the reserve topped up or new stakes are refused.
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-2">
        {[
          ['Reward reserve (free)', st ? fmt18(st.reserve, 4) : '…'],
          ['Interest promised', st ? fmt18(st.committed, 4) : '…'],
          ['Total staked', st ? fmt18(st.principal) : '…'],
          ['New stakes', st ? (st.paused ? 'Paused' : 'Open') : '…'],
          ...(st?.terms ?? []).map((t) => [`Room left ${days(t.duration)}d`, `${fmt18(t.capacity)} nUSD`]),
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-[#EEF5FB] px-4 py-3">
            <dt className="text-xs text-[#4A6585]">{k}</dt>
            <dd className="mt-1 text-[#0B2A4A]">{v}</dd>
          </div>
        ))}
      </dl>

      {isOwner && st && (
        <div className="mt-5 space-y-3">
          <div className="flex gap-2">
            <input
              inputMode="decimal"
              placeholder="nUSD to add to reserve"
              value={fund}
              onChange={(e) => /^\d*\.?\d*$/.test(e.target.value.replace(',', '.')) && setFund(e.target.value.replace(',', '.'))}
              className="w-full min-w-0 rounded-full bg-[#EEF5FB] px-4 py-2.5 text-[#0B2A4A] outline-none"
            />
            <button
              type="button"
              disabled={busy || !fundUnits}
              onClick={() =>
                act(async () => {
                  if (!wallet.address || !fundUnits) return;
                  if ((await allowance(TOKENS.nUSD.address, wallet.address, TERM_STAKE)) < fundUnits) {
                    await send(TOKENS.nUSD.address, approveData(TERM_STAKE, fundUnits));
                  }
                  await send(TERM_STAKE, fundData(fundUnits));
                  setFund('');
                }, 'Reserve funded.')
              }
              className="rounded-full bg-[#8EE8F0] px-4 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] disabled:opacity-50 whitespace-nowrap"
            >
              Fund
            </button>
          </div>
          <button
            type="button"
            disabled={busy || !fundUnits || fundUnits > st.reserve}
            onClick={() => act(() => send(TERM_STAKE, withdrawReserveData(wallet.address!, fundUnits!)), 'Reserve withdrawn.')}
            className="w-full rounded-full bg-[#EEF5FB] py-2.5 text-sm text-[#0B2A4A] disabled:opacity-50"
          >
            Withdraw that amount from the free reserve
          </button>

          {st.terms.map((t) => (
            <div key={t.id} className="flex items-center gap-2">
              <span className="w-20 text-sm text-[#4A6585]">{days(t.duration)} days</span>
              <input
                inputMode="decimal"
                placeholder={pct(t.aprBps)}
                value={rates[t.id] ?? ''}
                onChange={(e) => setRates((r) => ({ ...r, [t.id]: e.target.value.replace(',', '.') }))}
                className="w-full min-w-0 rounded-full bg-[#EEF5FB] px-4 py-2.5 text-[#0B2A4A] outline-none"
              />
              <button
                type="button"
                disabled={busy || !(Number(rates[t.id]) > 0 && Number(rates[t.id]) <= 50)}
                onClick={() =>
                  act(
                    () => send(TERM_STAKE, setTermData(t.id, Math.round(Number(rates[t.id]) * 100), t.active)),
                    'Rate updated for new stakes.',
                  )
                }
                className="rounded-full bg-[#8EE8F0] px-4 py-2.5 text-sm text-[#0B2A4A] disabled:opacity-50 whitespace-nowrap"
              >
                Set %
              </button>
            </div>
          ))}

          <button
            type="button"
            disabled={busy}
            onClick={() => act(() => send(TERM_STAKE, setStakingPausedData(!st.paused)), st.paused ? 'Staking reopened.' : 'New stakes paused.')}
            className="w-full rounded-full bg-white border border-[rgba(11,42,74,0.12)] py-2.5 text-sm text-[#0B2A4A] disabled:opacity-50"
          >
            {st.paused ? 'Reopen new stakes' : 'Pause new stakes'}
          </button>
        </div>
      )}
      {msg && <p className={`mt-3 text-sm ${msg.ok ? 'text-emerald-700' : 'text-rose-600'}`}>{msg.text}</p>}
    </Card>
  );
}
