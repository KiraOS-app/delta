import { useCallback, useEffect, useState } from 'react';
import { approveData, waitForTx } from './montra';
import { allowance } from './nusd';
import { getProvider, type Wallet } from './useWallet';
import { TOKENS } from './config';
import {
  depositData,
  redeemData,
  vaultPosition,
  vaultStats,
  withdrawData,
  type VaultPosition,
  type VaultStats,
} from './vault';

export type VaultRun = { state: 'idle' | 'working' | 'done' | 'error'; msg?: string };

/** Live stats + the connected wallet's position for one NereoVault, plus deposit/withdraw. */
export function useVault(address: string, wallet: Wallet) {
  const [stats, setStats] = useState<VaultStats | null>(null);
  const [pos, setPos] = useState<VaultPosition | null>(null);
  const [run, setRun] = useState<VaultRun>({ state: 'idle' });
  const user = wallet.step === 'verified' ? wallet.address : null;

  const refresh = useCallback(async () => {
    if (!address) return;
    try {
      setStats(await vaultStats(address));
      setPos(user ? await vaultPosition(address, user) : null);
    } catch {
      /* RPC hiccup: keep the last values */
    }
  }, [address, user]);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 30_000);
    return () => clearInterval(t);
  }, [refresh]);

  async function send(to: string, data: string) {
    const eth = getProvider();
    if (!eth || !user) throw new Error('Connect a wallet first.');
    const hash = (await eth.request({ method: 'eth_sendTransaction', params: [{ from: user, to, data }] })) as string;
    await waitForTx(hash);
  }

  async function deposit(amount: bigint) {
    if (!user || !address) return false;
    try {
      if ((await allowance(TOKENS.nUSD.address, user, address)) < amount) {
        setRun({ state: 'working', msg: 'Approve nUSD in wallet…' });
        await send(TOKENS.nUSD.address, approveData(address, amount));
      }
      setRun({ state: 'working', msg: 'Confirm deposit in wallet…' });
      await send(address, depositData(amount, user));
      setRun({ state: 'done', msg: 'Deposited.' });
      await refresh();
      return true;
    } catch (e: any) {
      setRun({ state: 'error', msg: e?.code === 4001 ? 'Request rejected in wallet.' : e?.message ?? 'Deposit failed.' });
      return false;
    }
  }

  /** Withdraw `amount` nUSD; at or above the full position, redeem every share so nothing is left behind. */
  async function withdraw(amount: bigint) {
    if (!user || !address || !pos) return false;
    try {
      setRun({ state: 'working', msg: 'Confirm withdrawal in wallet…' });
      await send(address, amount >= pos.assets ? redeemData(pos.maxRedeem, user) : withdrawData(amount, user));
      setRun({ state: 'done', msg: 'Withdrawn to your wallet.' });
      await refresh();
      return true;
    } catch (e: any) {
      setRun({ state: 'error', msg: e?.code === 4001 ? 'Request rejected in wallet.' : e?.message ?? 'Withdrawal failed.' });
      return false;
    }
  }

  const locked = !!pos && pos.shares > BigInt(0) && pos.maxRedeem === BigInt(0);
  return { stats, pos, run, setRun, deposit, withdraw, locked, refresh };
}
