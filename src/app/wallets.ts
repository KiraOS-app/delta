/**
 * Wallet sources for Connect Wallet:
 *  - every browser wallet that announces itself (EIP-6963: MetaMask, Rabby,
 *    OKX, Coinbase, Phantom, …), plus the legacy window.ethereum
 *  - WalletConnect (QR / mobile wallets) when VITE_WALLETCONNECT_PROJECT_ID is set
 *  - on phones with no wallet: deep links that reopen the site inside a wallet app
 */
export type Eip1193 = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, cb: (...args: any[]) => void) => void;
  removeListener?: (event: string, cb: (...args: any[]) => void) => void;
  disconnect?: () => Promise<void>;
};

export type DetectedWallet = { id: string; name: string; icon?: string; provider: Eip1193 };

const detected = new Map<string, DetectedWallet>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((f) => f());

if (typeof window !== 'undefined') {
  window.addEventListener('eip6963:announceProvider', (e: Event) => {
    const d = (e as CustomEvent).detail;
    if (!d?.info?.uuid || !d?.provider) return;
    detected.set(d.info.rdns || d.info.uuid, { id: d.info.rdns || d.info.uuid, name: d.info.name, icon: d.info.icon, provider: d.provider });
    notify();
  });
  window.dispatchEvent(new Event('eip6963:requestProvider'));
}

export function getDetected(): DetectedWallet[] {
  const list = [...detected.values()];
  // Old-style injected wallet that does not announce itself
  if (!list.length && window.ethereum) list.push({ id: 'injected', name: 'Browser wallet', provider: window.ethereum });
  return list;
}

export function onDetectedChange(f: () => void) {
  listeners.add(f);
  window.dispatchEvent(new Event('eip6963:requestProvider'));
  return () => listeners.delete(f);
}

// ---- WalletConnect ------------------------------------------------------------
export const WC_PROJECT_ID: string = (import.meta as any).env?.VITE_WALLETCONNECT_PROJECT_ID ?? '';

let wc: Eip1193 | null = null;
export async function getWalletConnect(): Promise<Eip1193> {
  if (wc) return wc;
  if (!WC_PROJECT_ID) throw new Error('WalletConnect is not set up yet.');
  const mod: any = await import('@walletconnect/ethereum-provider');
  const provider = await mod.EthereumProvider.init({
    projectId: WC_PROJECT_ID,
    optionalChains: [99901, 999, 1, 42161, 8453, 10, 137, 56],
    rpcMap: { 99901: 'https://rpc.elysium.kinetiq.xyz' },
    showQrModal: true,
    metadata: {
      name: 'NEREO',
      description: 'Stablecoin staking on Elysium',
      url: window.location.origin,
      icons: [`${window.location.origin}/favicon.png`],
    },
  });
  await provider.connect();
  wc = provider as Eip1193;
  return wc;
}

export function resetWalletConnect() {
  wc?.disconnect?.().catch(() => {});
  wc = null;
}

// ---- Phones without an injected wallet -----------------------------------------
export const isMobile = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

export function deepLinks() {
  const host = window.location.host + window.location.pathname;
  const url = encodeURIComponent(window.location.href);
  return [
    { name: 'MetaMask', href: `https://metamask.app.link/dapp/${host}` },
    { name: 'Trust Wallet', href: `https://link.trustwallet.com/open_url?coin_id=60&url=${url}` },
    { name: 'OKX Wallet', href: `okx://wallet/dapp/url?dappUrl=${url}` },
    { name: 'Coinbase Wallet', href: `https://go.cb-w.com/dapp?cb_url=${url}` },
  ];
}
