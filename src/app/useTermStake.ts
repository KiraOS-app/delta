import { useCallback, useEffect, useState } from 'react';
import { approveData, balanceOf, waitForTx } from './montra';
import { allowance } from './nusd';
import { getProvider, type Wallet } from './useWallet';
import { TERM_STAKE, TOKENS } from './config';
import { positionsOf, stakeData, termStats, withdrawData, type Position, type TermStats } from './termstake';

export type Run = { state: 'idle' | 'working' | 'done' | 'error'; msg?: string };

/** Fixed-rate staking: contract stats, the wallet's positions and balance, stake/withdraw. */
export function useTermStake(wallet: Wallet) {
  const [stats, setStats] = useState<TermStats | null>(null);
  const [positions, setPositions] = useState<Position[] | null>(null);
  const [balance, setBalance] = useState<bigint | null>(null);
  const [run, setRun] = useState<Run>({ state: 'idle' });
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const user = wallet.step === 'verified' ? wallet.address : null;

  const refresh = useCallback(async () => {
    if (!TERM_STAKE) return;
    try {
      setStats(await termStats(TERM_STAKE));
      if (user) {
        const [p, b] = await Promise.all([positionsOf(TERM_STAKE, user), balanceOf(TOKENS.nUSD.address, user)]);
        setPositions(p);
        setBalance(b);
      } else {
        setPositions(null);
        setBalance(null);
      }
    } catch {
      /* keep last values on RPC hiccups */
    }
  }, [user]);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 30_000);
    const c = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 15_000);
    return () => {
      clearInterval(t);
      clearInterval(c);
    };
  }, [refresh]);

  async function send(to: string, data: string) {
    const eth = getProvider();
    if (!eth || !user) throw new Error('Connect a wallet first.');
    const hash = (await eth.request({ method: 'eth_sendTransaction', params: [{ from: user, to, data }] })) as string;
    await waitForTx(hash);
  }

  const fail = (e: any, fallback: string) =>
    setRun({ state: 'error', msg: e?.code === 4001 ? 'Request rejected in wallet.' : e?.message ?? fallback });

  async function stake(termId: number, amount: bigint) {
    if (!user) return false;
    try {
      if ((await allowance(TOKENS.nUSD.address, user, TERM_STAKE)) < amount) {
        setRun({ state: 'working', msg: 'Approve nUSD in wallet…' });
        await send(TOKENS.nUSD.address, approveData(TERM_STAKE, amount));
      }
      setRun({ state: 'working', msg: 'Confirm stake in wallet…' });
      await send(TERM_STAKE, stakeData(termId, amount));
      setRun({ state: 'done', msg: 'Staked. Your interest is locked in.' });
      await refresh();
      return true;
    } catch (e) {
      fail(e, 'Stake failed.');
      return false;
    }
  }

  async function withdraw(id: number) {
    try {
      setRun({ state: 'working', msg: 'Confirm withdrawal in wallet…' });
      await send(TERM_STAKE, withdrawData(id));
      setRun({ state: 'done', msg: 'Principal and interest sent to your wallet.' });
      await refresh();
    } catch (e) {
      fail(e, 'Withdrawal failed.');
    }
  }

  return { stats, positions, balance, run, now, stake, withdraw, refresh, live: !!TERM_STAKE };
}

export type TermStakeState = ReturnType<typeof useTermStake>;
