/**
 * NEREO token & contract config (Elysium mainnet, chain 99901).
 *
 * Fill these in once the contracts are deployed. While SWAP_ROUTER is empty
 * the Swap panel works as a preview: quotes show, but the Swap button stays
 * disabled and no transaction is ever sent.
 */
export type TokenSymbol = 'USDC' | 'NRO' | 'nUSD';

export const TOKENS: Record<TokenSymbol, { name: string; address: string; decimals: number }> = {
  USDC: { name: 'USD Coin (Elysium)', address: '0xb47c4c8f73f009cc0c0d3f92b388d13e293f0b65', decimals: 6 },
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
 * Smart Vaults shown on /app/vault. apy: a number, 'aave' (live Aave V3 USDC
 * supply APY), or null; tvl stays null until
 * real numbers exist, and Deposit stays disabled while address is empty.
 */
export type Vault = {
  id: string;
  name: string;
  asset: 'nUSD';
  description: string;
  risk: 'Low' | 'Medium' | 'High';
  apy: number | 'aave' | null; // percent, or 'aave' = live Aave V3 USDC rate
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
    apy: 'aave',
    tvl: null,
    address: '',
  },
  {
    id: 'boost',
    name: 'nUSD Boost Vault',
    asset: 'nUSD',
    description: 'For longer holders: deposits stay in for a set period in exchange for a higher share of yield.',
    risk: 'Medium',
    apy: 'aave',
    tvl: null,
    address: '',
  },
];

/**
 * Staking pools on /app/stake. apr: a number, 'aave' (live Aave V3 USDC
 * supply rate) or null;
 * Stake/Unstake stay disabled while address is empty.
 */
export const STAKING: Record<'nUSD' | 'NRO', { address: string; apr: number | 'aave' | null; reward: string; lockDays: number }> = {
  nUSD: { address: '', apr: 'aave', reward: 'nUSD', lockDays: 0 },
  NRO: { address: '', apr: null, reward: 'NRO', lockDays: 0 },
};



/**
 * Bridge into Elysium through Relay (https://relay.link). Chain ids and USDC
 * addresses come from Relay's chains API (api.relay.link/chains).
 */
export const ELYSIUM_USDC = '0xb47c4c8f73f009cc0c0d3f92b388d13e293f0b65';
export const NATIVE = '0x0000000000000000000000000000000000000000';

export const BRIDGE_CHAINS = [
  { id: 999, name: 'HyperEVM', native: 'HYPE', usdc: '0xb88339cb7199b77e23db6e890353e22632ba630f' },
  { id: 1, name: 'Ethereum', native: 'ETH', usdc: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48' },
  { id: 42161, name: 'Arbitrum', native: 'ETH', usdc: '0xaf88d065e77c8cc2239327c5edb3a432268e5831' },
  { id: 8453, name: 'Base', native: 'ETH', usdc: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913' },
] as const;
