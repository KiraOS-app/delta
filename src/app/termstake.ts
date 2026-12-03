/**
 * NereoTermStake — fixed-rate, fixed-term nUSD staking (7 days / 30 days).
 * Interest = amount × apr × duration ÷ year, set aside from the reward reserve at stake time.
 */
import { ethCall } from './montra';

const SEL = {
  terms: '0xc0aa0e8a',
  termCount: '0x0f85e0d3',
  positions: '0x99fbab88',
  positionsOf: '0xf867d46b',
  rewardReserve: '0xcab64bcd',
  totalPrincipal: '0x4b1533b2',
  totalCommitted: '0x1d3231d4',
  stakingPaused: '0xbbb781cc',
  capacity: '0xab1bbeca',
  stake: '0x7b0472f0',
  withdraw: '0x2e1a7d4d',
  fund: '0xca1d209d',
  withdrawReserve: '0x1c58ce14',
  setStakingPaused: '0x15b31bbb',
  setTerm: '0x28107550',
};

const w = (hex: string) => hex.replace(/^0x/, '').toLowerCase().padStart(64, '0');
const u = (v: bigint | number) => BigInt(v).toString(16).padStart(64, '0');
const words = (hex: string) => (hex.replace(/^0x/, '').match(/.{64}/g) ?? []) as string[];
const at = (hex: string, i: number) => BigInt('0x' + (words(hex)[i] ?? '0'));

const BPS = BigInt(10_000);
const YEAR = BigInt(365 * 86_400);

export type Term = { id: number; duration: number; aprBps: number; active: boolean; capacity: bigint };
export type Position = {
  id: number;
  termId: number;
  aprBps: number;
  start: number;
  end: number;
  closed: boolean;
  amount: bigint;
  interest: bigint;
};

export const interestFor = (amount: bigint, t: Pick<Term, 'aprBps' | 'duration'>) =>
  (amount * BigInt(t.aprBps) * BigInt(t.duration)) / (BPS * YEAR);

export async function termStats(c: string) {
  const [n, reserve, principal, committed, paused] = await Promise.all([
    ethCall(c, SEL.termCount),
    ethCall(c, SEL.rewardReserve),
    ethCall(c, SEL.totalPrincipal),
    ethCall(c, SEL.totalCommitted),
    ethCall(c, SEL.stakingPaused),
  ]);
  const count = Number(at(n, 0));
  const terms: Term[] = await Promise.all(
    Array.from({ length: count }, async (_, id) => {
      const [t, cap] = await Promise.all([ethCall(c, SEL.terms + u(id)), ethCall(c, SEL.capacity + u(id))]);
      return { id, duration: Number(at(t, 0)), aprBps: Number(at(t, 1)), active: at(t, 2) !== BigInt(0), capacity: at(cap, 0) };
    }),
  );
  return {
    terms,
    reserve: at(reserve, 0),
    principal: at(principal, 0),
    committed: at(committed, 0),
    paused: at(paused, 0) !== BigInt(0),
  };
}

export async function positionsOf(c: string, user: string): Promise<Position[]> {
  const r = await ethCall(c, SEL.positionsOf + w(user));
  const len = Number(at(r, 1));
  const ids = Array.from({ length: len }, (_, i) => Number(at(r, 2 + i)));
  const list = await Promise.all(
    ids.map(async (id) => {
      const p = await ethCall(c, SEL.positions + u(id));
      return {
        id,
        termId: Number(at(p, 1)),
        aprBps: Number(at(p, 2)),
        start: Number(at(p, 3)),
        end: Number(at(p, 4)),
        closed: at(p, 5) !== BigInt(0),
        amount: at(p, 6),
        interest: at(p, 7),
      };
    }),
  );
  return list.reverse(); // newest first
}

export type TermStats = Awaited<ReturnType<typeof termStats>>;

export const stakeData = (termId: number, amount: bigint) => SEL.stake + u(termId) + u(amount);
export const withdrawData = (id: number) => SEL.withdraw + u(id);
export const fundData = (amount: bigint) => SEL.fund + u(amount);
export const withdrawReserveData = (to: string, amount: bigint) => SEL.withdrawReserve + w(to) + u(amount);
export const setStakingPausedData = (p: boolean) => SEL.setStakingPaused + u(p ? 1 : 0);
export const setTermData = (id: number, aprBps: number, active: boolean) => SEL.setTerm + u(id) + u(aprBps) + u(active ? 1 : 0);

export const days = (secs: number) => Math.round(secs / 86_400);
export const pct = (bps: number) => `${(bps / 100).toFixed(2)}%`;
export const fmtDate = (ts: number) =>
  new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** Shown before the contract is live (matches the constructor defaults). */
export const DEFAULT_TERMS: Term[] = [
  { id: 0, duration: 7 * 86_400, aprBps: 370, active: true, capacity: BigInt(0) },
  { id: 1, duration: 30 * 86_400, aprBps: 550, active: true, capacity: BigInt(0) },
];
