/**
 * NEREO token & contract config (Elysium mainnet, chain 99901).
 *
 * Fill these in once the contracts are deployed. While SWAP_ROUTER is empty
 * the Swap panel works as a preview: quotes show, but the Swap button stays
 * disabled and no transaction is ever sent.
 */
export type TokenSymbol = 'USDC' | 'NRO' | 'nUSD';

export const TOKENS: Record<TokenSymbol, { name: string; address: string; decimals: number }> = {
  USDC: { name: 'USD Coin (Elysium)', address: '', decimals: 6 },
  NRO: { name: 'NEREO token', address: '', decimals: 18 },
  nUSD: { name: 'NEREO USD', address: '', decimals: 18 },
};

/** Price of 1 unit of each input token in nUSD. null = no price yet. */
export const RATES: Record<'USDC' | 'NRO', number | null> = {
  USDC: 1, // USDC → nUSD is 1:1
  NRO: null, // set once NRO has a market price / oracle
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
  asset: 'nUSD';
  description: string;
  risk: 'Low' | 'Medium' | 'High';
  apy: number | null; // percent
  tvl: number | null; // in nUSD
  address: string;
};

export const VAULTS: Vault[] = [
  {
    id: 'core',
    name: 'nUSD Core Vault',
    asset: 'nUSD',
    description: 'The base vault. Deposit nUSD and earn NEREO staking yield, withdraw any time.',
    risk: 'Low',
    apy: null,
    tvl: null,
    address: '',
  },
  {
    id: 'boost',
    name: 'nUSD Boost Vault',
    asset: 'nUSD',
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
export const STAKING: Record<'nUSD' | 'NRO', { address: string; apr: number | null; reward: string; lockDays: number }> = {
  nUSD: { address: '', apr: null, reward: 'nUSD', lockDays: 0 },
  NRO: { address: '', apr: null, reward: 'NRO', lockDays: 0 },
};

/** Tokens listed on /app/market. coingeckoId = live price; price = fixed/manual; neither = "—". */
export const MARKET: { symbol: string; name: string; coingeckoId?: string; price?: number }[] = [
  { symbol: 'NRO', name: 'NEREO token' },
  { symbol: 'nUSD', name: 'NEREO USD' },
  { symbol: 'USDC', name: 'USD Coin', coingeckoId: 'usd-coin' },
  { symbol: 'HYPE', name: 'Hyperliquid (Elysium gas)', coingeckoId: 'hyperliquid' },
];

/** Bridge into Elysium. Empty address = preview only. */
export const BRIDGE = {
  address: '',
  chains: ['HyperEVM', 'Ethereum', 'Arbitrum', 'Base'] as const,
  tokens: ['USDC', 'HYPE'] as const,
};
