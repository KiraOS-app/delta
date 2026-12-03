/**
 * NereoVault (ERC-4626 staked nUSD) reads and calldata.
 * APY = rewardRate × seconds per year ÷ totalAssets — only rewards actually streaming right now.
 */
import { ethCall, balanceOf } from './montra';
import { TOKENS } from './config';

const SEL = {
  totalAssets: '0x01e1d114',
  rewardRate: '0x7b0a47ee',
  depositsPaused: '0x60da3e83',
  balanceOf: '0x70a08231',
  convertToAssets: '0x07a2d13a',
  maxRedeem: '0xd905777e',
  unlocksAt: '0x9847a0c6',
  deposit: '0x6e553f65',
  withdraw: '0xb460af94',
  redeem: '0xba087652',
  addRewards: '0xbeceed39',
  setDepositsPaused: '0x1c481e2d',
};

const w = (hex: string) => hex.replace(/^0x/, '').toLowerCase().padStart(64, '0');
const u = (v: bigint) => v.toString(16).padStart(64, '0');
const big = (hex: string) => BigInt('0x' + (hex.replace(/^0x/, '').slice(0, 64) || '0'));

const YEAR = BigInt(31_536_000);

export async function vaultStats(vault: string) {
  const [ta, rr, p] = await Promise.all([
    ethCall(vault, SEL.totalAssets),
    ethCall(vault, SEL.rewardRate),
    ethCall(vault, SEL.depositsPaused),
  ]);
  const tvl = big(ta);
  const rate = big(rr);
  // basis points with 2 extra decimals, avoids float on huge bigints
  const apy = tvl > BigInt(0) && rate > BigInt(0) ? Number((rate * YEAR * BigInt(1_000_000)) / tvl) / 10_000 : null;
  return { tvl, apy, paused: big(p) !== BigInt(0) };
}

export async function vaultPosition(vault: string, user: string) {
  const [sh, mr, ul, wallet] = await Promise.all([
    ethCall(vault, SEL.balanceOf + w(user)),
    ethCall(vault, SEL.maxRedeem + w(user)),
    ethCall(vault, SEL.unlocksAt + w(user)),
    balanceOf(TOKENS.nUSD.address, user),
  ]);
  const shares = big(sh);
  const assets = shares > BigInt(0) ? big(await ethCall(vault, SEL.convertToAssets + u(shares))) : BigInt(0);
  return { shares, assets, maxRedeem: big(mr), unlocksAt: Number(big(ul)), wallet };
}

export type VaultStats = Awaited<ReturnType<typeof vaultStats>>;
export type VaultPosition = Awaited<ReturnType<typeof vaultPosition>>;

export const depositData = (assets: bigint, receiver: string) => SEL.deposit + u(assets) + w(receiver);
export const withdrawData = (assets: bigint, user: string) => SEL.withdraw + u(assets) + w(user) + w(user);
export const redeemData = (shares: bigint, user: string) => SEL.redeem + u(shares) + w(user) + w(user);
export const addRewardsData = (amount: bigint) => SEL.addRewards + u(amount);
export const setDepositsPausedData = (p: boolean) => SEL.setDepositsPaused + u(p ? BigInt(1) : BigInt(0));

/** 18-decimals bigint → short string. */
export function fmt18(v: bigint, dp = 2) {
  const s = v.toString().padStart(19, '0');
  const whole = s.slice(0, -18).replace(/^0+(?=\d)/, '');
  const frac = s.slice(-18, -18 + dp);
  return `${Number(whole).toLocaleString('en-US')}${dp ? '.' + frac : ''}`;
}

/** "12.5" → 12500000000000000000n (18 decimals). */
export function to18(v: string): bigint | null {
  if (!/^\d*\.?\d*$/.test(v) || v === '' || v === '.') return null;
  const [a, b = ''] = v.split('.');
  return BigInt((a || '0') + b.slice(0, 18).padEnd(18, '0'));
}
