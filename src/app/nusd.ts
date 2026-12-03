/**
 * nUSD on Elysium — NUSDMinter (USDC <-> nUSD 1:1 peg module).
 *   mint(uint256 usdcIn, address receiver, uint256 minNusdOut)
 *   redeem(uint256 nusdIn, address receiver, uint256 minUsdcOut)
 *   previewMint(uint256) -> (nusdOut, fee) · previewRedeem(uint256) -> (usdcOut, fee)
 */
import { ethCall } from './montra';
import { NUSD_MINTER, TOKENS } from './config';

const SEL = {
  mint: '0x836a1040',
  redeem: '0xd8780161',
  previewMint: '0xb3d7f6b9',
  previewRedeem: '0x4cdad506',
  acceptOwnership: '0x79ba5097',
  owner: '0x8da5cb5b',
  pendingOwner: '0xe30c3978',
  totalSupply: '0x18160ddd',
  mintCap: '0x76c71ca1',
  paused: '0x5c975abb',
  reserves: '0x75172a8b',
  allowance: '0xdd62ed3e',
  mintFeeBps: '0x97c8bcc1',
  redeemFeeBps: '0x09f6442c',
};

const w = (hex: string) => hex.replace(/^0x/, '').toLowerCase().padStart(64, '0');
const u = (v: bigint) => v.toString(16).padStart(64, '0');
const words = (hex: string) => (hex.replace(/^0x/, '').match(/.{64}/g) ?? []) as string[];
const big = (hex: string, i = 0) => BigInt('0x' + (words(hex)[i] ?? '0'));
const addr = (hex: string) => '0x' + (words(hex)[0] ?? '0'.repeat(64)).slice(24);

export const NUSD_ADDRESS = TOKENS.nUSD.address;
export const USDC_ADDRESS = TOKENS.USDC.address;

export async function previewMint(usdcIn: bigint) {
  const r = await ethCall(NUSD_MINTER, SEL.previewMint + u(usdcIn));
  return { out: big(r, 0), fee: big(r, 1) };
}

export async function previewRedeem(nusdIn: bigint) {
  const r = await ethCall(NUSD_MINTER, SEL.previewRedeem + u(nusdIn));
  return { out: big(r, 0), fee: big(r, 1) };
}

export const mintData = (usdcIn: bigint, receiver: string, minOut: bigint) => SEL.mint + u(usdcIn) + w(receiver) + u(minOut);
export const redeemData = (nusdIn: bigint, receiver: string, minOut: bigint) =>
  SEL.redeem + u(nusdIn) + w(receiver) + u(minOut);

export async function allowance(token: string, owner: string, spender: string) {
  return big(await ethCall(token, SEL.allowance + w(owner) + w(spender)));
}

// ---- admin reads ---------------------------------------------------------------
export async function ownerOf(contract: string) {
  const [o, p] = await Promise.all([ethCall(contract, SEL.owner), ethCall(contract, SEL.pendingOwner)]);
  return { owner: addr(o).toLowerCase(), pending: addr(p).toLowerCase() };
}

export const acceptOwnershipData = SEL.acceptOwnership;

export async function nusdStats() {
  const [supply, cap, paused, reserves, mf, rf] = await Promise.all([
    ethCall(NUSD_ADDRESS, SEL.totalSupply),
    ethCall(NUSD_MINTER, SEL.mintCap),
    ethCall(NUSD_MINTER, SEL.paused),
    ethCall(NUSD_MINTER, SEL.reserves),
    ethCall(NUSD_MINTER, SEL.mintFeeBps),
    ethCall(NUSD_MINTER, SEL.redeemFeeBps),
  ]);
  return {
    supply: big(supply),
    cap: big(cap),
    paused: big(paused) !== BigInt(0),
    reserves: big(reserves),
    mintFeeBps: Number(big(mf)),
    redeemFeeBps: Number(big(rf)),
  };
}

export type NusdStats = Awaited<ReturnType<typeof nusdStats>>;
