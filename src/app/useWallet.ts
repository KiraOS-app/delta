import { useCallback, useEffect, useState } from 'react';

type Eip1193 = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, cb: (...args: any[]) => void) => void;
  removeListener?: (event: string, cb: (...args: any[]) => void) => void;
};

declare global {
  interface Window {
    ethereum?: Eip1193;
  }
}

// Elysium mainnet (Kinetiq L2 on HyperEVM)
export const ELYSIUM_CHAIN_ID = '0x1863d'; // 99901

export type WalletStep = 'idle' | 'connecting' | 'signing' | 'verified' | 'error';

/**
 * Wallet with two-step verification:
 *   1. the user approves the connection in their wallet (eth_requestAccounts)
 *   2. the user signs a one-time message proving they own the address
 * Nothing runs on page load and nothing is remembered, so a visit never
 * connects on its own.
 */
export function useWallet() {
  const [address, setAddress] = useState<string | null>(null);
  const [step, setStep] = useState<WalletStep>('idle');
  const [error, setError] = useState<string | null>(null);
  const [wrongChain, setWrongChain] = useState(false);

  const reset = useCallback(() => {
    setAddress(null);
    setStep('idle');
    setWrongChain(false);
  }, []);

  // Any account or network change drops verification; the user must verify again.
  useEffect(() => {
    const eth = window.ethereum;
    if (!eth?.on) return;
    const onAccounts = () => reset();
    const onChain = (id: string) => setWrongChain(id.toLowerCase() !== ELYSIUM_CHAIN_ID);
    eth.on('accountsChanged', onAccounts);
    eth.on('chainChanged', onChain);
    return () => {
      eth.removeListener?.('accountsChanged', onAccounts);
      eth.removeListener?.('chainChanged', onChain);
    };
  }, [reset]);

  const connect = useCallback(async () => {
    const eth = window.ethereum;
    setError(null);
    if (!eth) {
      setStep('error');
      setError('No wallet found. Install MetaMask, Rabby or another EVM wallet.');
      return;
    }
    try {
      // Verification 1 — connection approval
      setStep('connecting');
      const accounts = (await eth.request({ method: 'eth_requestAccounts' })) as string[];
      const account = accounts?.[0];
      if (!account) throw new Error('No account returned by wallet.');

      // Verification 2 — signature proving ownership
      setStep('signing');
      const nonce = crypto.getRandomValues(new Uint32Array(2)).join('');
      const message = [
        'NEREO — verify wallet ownership',
        '',
        `Address: ${account}`,
        `Nonce: ${nonce}`,
        `Issued at: ${new Date().toISOString()}`,
        '',
        'This signature does not send a transaction or cost gas.',
      ].join('\n');
      await eth.request({ method: 'personal_sign', params: [message, account] });

      setAddress(account);
      setStep('verified');

      // Ask to switch to Elysium (optional — user may decline)
      const chainId = ((await eth.request({ method: 'eth_chainId' })) as string).toLowerCase();
      if (chainId !== ELYSIUM_CHAIN_ID) {
        setWrongChain(true);
        await switchToElysium();
      }
    } catch (e: any) {
      reset();
      setStep('error');
      setError(e?.code === 4001 ? 'Request rejected in wallet.' : e?.message ?? 'Connection failed.');
    }
  }, [reset]);

  const switchToElysium = useCallback(async () => {
    const eth = window.ethereum;
    if (!eth) return;
    try {
      await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: ELYSIUM_CHAIN_ID }] });
      setWrongChain(false);
    } catch (e: any) {
      if (e?.code === 4902) {
        try {
          await eth.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: ELYSIUM_CHAIN_ID,
                chainName: 'Elysium',
                nativeCurrency: { name: 'HYPE', symbol: 'HYPE', decimals: 18 },
                rpcUrls: ['https://rpc.elysium.kinetiq.xyz'],
              },
            ],
          });
          setWrongChain(false);
        } catch {
          setError('Add the Elysium network (chain ID 99901) to your wallet first.');
        }
      }
    }
  }, []);

  return { address, step, error, wrongChain, connect, disconnect: reset, switchToElysium };
}

export type Wallet = ReturnType<typeof useWallet>;

export const shortAddr = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
