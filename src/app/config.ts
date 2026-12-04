/**
 * NEREO token & contract config (Elysium mainnet, chain 99901).
 *
 * Fill these in once the contracts are deployed. While SWAP_ROUTER is empty
 * the Swap panel works as a preview: quotes show, but the Swap button stays
 * disabled and no transaction is ever sent.
 */
export type TokenSymbol = 'USDC' | 'NEREO' | 'nUSD';

export const TOKENS: Record<TokenSymbol, { name: string; address: string; decimals: number }> = {
  USDC: { name: 'USD Coin (Elysium)', address: '0xb47c4c8f73f009cc0c0d3f92b388d13e293f0b65', decimals: 6 },
  NEREO: { name: 'Nereo', address: '0xb6048e38c902d4c005756a7b85521fa8f6660a00', decimals: 18 }, // Montra token
  nUSD: { name: 'NEREO USD', address: '0xb3f9c2ee8387aee6046a32f8d46770135bb85b13', decimals: 18 },
};

/** Price of 1 unit of each input token in nUSD. null = no price yet. */
export const RATES: Record<'USDC' | 'NEREO', number | null> = {
  USDC: 1, // USDC → nUSD is 1:1
  NEREO: null, // set once NEREO has a market price / oracle
};

export const SWAP_FEE_BPS = 0; // e.g. 10 = 0.10%

export const SWAP_ROUTER = '0xba1ef12a530b674e42ba09df99524ee66bd916f5'; // NUSDMinter (USDC <-> nUSD)
export const NUSD_MINTER = SWAP_ROUTER;

/**
 * nUSD vaults (NereoVault, ERC-4626) on Elysium. Fill the addresses after the
 * "deploy nUSD vaults" workflow. APY and TVL are read on-chain: APY comes only
 * from nUSD rewards actually streaming into the vault, so it shows "—" until
 * the treasury adds rewards. While address is empty, deposits stay disabled.
 */
export const CORE_VAULT = '0xca31f3d2c775d092bb236a0e36edb25bf3791f65'; // snUSD
export const BOOST_VAULT = '0x9c7ba64b4fff03162dba0deba3a79a285d155f67'; // bnUSD, 30-day lock

export type Vault = {
  id: 'core' | 'boost';
  name: string;
  symbol: string;
  asset: 'nUSD';
  description: string;
  risk: 'Low' | 'Medium' | 'High';
  lockDays: number;
  address: string;
};

export const VAULTS: Vault[] = [
  {
    id: 'core',
    name: 'nUSD Core Vault',
    symbol: 'snUSD',
    asset: 'nUSD',
    description: 'Deposit nUSD, earn the nUSD rewards streamed into the vault, withdraw any time.',
    risk: 'Low',
    lockDays: 0,
    address: CORE_VAULT,
  },
  {
    id: 'boost',
    name: 'nUSD Boost Vault',
    symbol: 'bnUSD',
    asset: 'nUSD',
    description: 'Deposits stay in for 30 days after your last deposit, in exchange for a bigger share of rewards.',
    risk: 'Medium',
    lockDays: 30,
    address: BOOST_VAULT,
  },
];

/**
 * Fixed-rate nUSD staking (NereoTermStake): 7 days 3.70%, 30 days 5.50%, read on-chain.
 * Used by /app/stake and /app/vault. The two vaults above are retired: withdraw-only.
 */
export const TERM_STAKE = '0x5e23f6d488fa7703d0ec7ea4304a5ff669e3d541'; // NereoTermStake

/**
 * Bridge into Elysium through Relay (https://relay.link). Chain ids and USDC
 * addresses come from Relay's chains API (api.relay.link/chains).
 */
export const ELYSIUM_USDC = '0xb47c4c8f73f009cc0c0d3f92b388d13e293f0b65';
export const NATIVE = '0x0000000000000000000000000000000000000000';

export const BRIDGE_CHAINS = [
  { id: 99901, name: 'Elysium', native: 'HYPE', usdc: '0xb47c4c8f73f009cc0c0d3f92b388d13e293f0b65' },
  { id: 999, name: 'HyperEVM', native: 'HYPE', usdc: '0xb88339cb7199b77e23db6e890353e22632ba630f' },
  { id: 1, name: 'Ethereum', native: 'ETH', usdc: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48' },
  { id: 42161, name: 'Arbitrum', native: 'ETH', usdc: '0xaf88d065e77c8cc2239327c5edb3a432268e5831' },
  { id: 8453, name: 'Base', native: 'ETH', usdc: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913' },
] as const;
