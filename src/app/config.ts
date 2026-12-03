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
