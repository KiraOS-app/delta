/**
 * RIVER token & contract config (Elysium mainnet, chain 99901).
 *
 * Fill these in once the contracts are deployed. While SWAP_ROUTER is empty
 * the Swap panel works as a preview: quotes show, but the Swap button stays
 * disabled and no transaction is ever sent.
 */
export type TokenSymbol = 'USDC' | 'RIVR' | 'rUSD';

export const TOKENS: Record<TokenSymbol, { name: string; address: string; decimals: number }> = {
  USDC: { name: 'USD Coin (Elysium)', address: '', decimals: 6 },
  RIVR: { name: 'RIVER token', address: '', decimals: 18 },
  rUSD: { name: 'RIVER USD', address: '', decimals: 18 },
};

/** Price of 1 unit of each input token in rUSD. null = no price yet. */
export const RATES: Record<'USDC' | 'RIVR', number | null> = {
  USDC: 1, // USDC → rUSD is 1:1
  RIVR: null, // set once RIVR has a market price / oracle
};

export const SWAP_FEE_BPS = 0; // e.g. 10 = 0.10%

export const SWAP_ROUTER = ''; // swap contract address — empty = not deployed

/**
 * Smart Vaults shown on /app/vault. Edit freely; apy/tvl stay null until
 * real numbers exist, and Deposit stays disabled while address is empty.
 */
export type Vault = {
  id: string;
  name: string;
  asset: 'rUSD';
  description: string;
  risk: 'Low' | 'Medium' | 'High';
  apy: number | null; // percent
  tvl: number | null; // in rUSD
  address: string;
};

export const VAULTS: Vault[] = [
  {
    id: 'core',
    name: 'rUSD Core Vault',
    asset: 'rUSD',
    description: 'The base vault. Deposit rUSD and earn RIVER staking yield, withdraw any time.',
    risk: 'Low',
    apy: null,
    tvl: null,
    address: '',
  },
  {
    id: 'boost',
    name: 'rUSD Boost Vault',
    asset: 'rUSD',
    description: 'For longer holders: deposits stay in for a set period in exchange for a higher share of yield.',
    risk: 'Medium',
    apy: null,
    tvl: null,
    address: '',
  },
];

/**
 * Staking pools on /app/stake. apr stays null until real numbers exist;
 * Stake/Unstake stay disabled while address is empty.
 */
export const STAKING: Record<'rUSD' | 'RIVR', { address: string; apr: number | null; reward: string; lockDays: number }> = {
  rUSD: { address: '', apr: null, reward: 'rUSD', lockDays: 0 },
  RIVR: { address: '', apr: null, reward: 'RIVR', lockDays: 0 },
};
