import { useCallback, useEffect, useState } from 'react';
import { getWalletConnect, resetWalletConnect, type Eip1193 } from './wallets';

declare global {
  interface Window {
    ethereum?: Eip1193;
  }
}

// Elysium mainnet (Kinetiq L2 on HyperEVM)
export const ELYSIUM_CHAIN_ID = '0x1863d'; // 99901

export type WalletStep = 'idle' | 'picking' | 'connecting' | 'signing' | 'verified' | 'error';

/** The provider the user picked (browser wallet or WalletConnect). Everything else reads it from here. */
let active: Eip1193 | null = null;
export const getProvider = (): Eip1193 | undefined => active ?? window.ethereum;

export type WalletChoice = { kind: 'injected'; provider: Eip1193 } | { kind: 'walletconnect' };

/**
 * Wallet with two-step verification:
 *   1. the user approves the connection in their wallet
 *   2. the user signs a one-time message proving they own the address
 * Nothing runs on page load and nothing is remembered, so a visit never
 * connects on its own. Connect opens a picker; the choice is then verified.
 */
export function useWallet() {
  const [address, setAddress] = useState<string | null>(null);
  const [step, setStep] = useState<WalletStep>('idle');
  const [error, setError] = useState<string | null>(null);
  const [wrongChain, setWrongChain] = useState(false);
  const [prov, setProv] = useState<Eip1193 | null>(null);

  const reset = useCallback(() => {
    setAddress(null);
    setStep('idle');
    setWrongChain(false);
  }, []);

  // Any account or network change drops verification; the user must verify again.
  useEffect(() => {
    const eth = prov;
    if (!eth?.on) return;
    const onAccounts = () => reset();
    const onChain = (id: string) => setWrongChain(String(id).toLowerCase() !== ELYSIUM_CHAIN_ID);
    const onDisconnect = () => reset();
    eth.on('accountsChanged', onAccounts);
    eth.on('chainChanged', onChain);
    eth.on('disconnect', onDisconnect);
    return () => {
      eth.removeListener?.('accountsChanged', onAccounts);
      eth.removeListener?.('chainChanged', onChain);
      eth.removeListener?.('disconnect', onDisconnect);
    };
  }, [prov, reset]);

  const switchToElysium = useCallback(async () => {
    const eth = getProvider();
    if (!eth) return;
    try {
      await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: ELYSIUM_CHAIN_ID }] });
      setWrongChain(false);
    } catch (e: any) {
      if (e?.code === 4902 || /unrecognized|not added|unknown chain/i.test(e?.message ?? '')) {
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

  /** Open the wallet picker. */
  const connect = useCallback(async () => {
    setError(null);
    setStep('picking');
  }, []);

  const cancelPick = useCallback(() => setStep((s) => (s === 'picking' ? 'idle' : s)), []);

  /** Connect with the chosen wallet, then verify ownership. */
  const connectWith = useCallback(
    async (choice: WalletChoice) => {
      setError(null);
      try {
        setStep('connecting');
        // Verification 1 — connection approval
        const eth = choice.kind === 'walletconnect' ? await getWalletConnect() : choice.provider;
        active = eth;
        setProv(eth);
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

        const chainId = String(await eth.request({ method: 'eth_chainId' })).toLowerCase();
        if (chainId !== ELYSIUM_CHAIN_ID) {
          setWrongChain(true);
          await switchToElysium();
        }
      } catch (e: any) {
        reset();
        setStep('error');
        setError(e?.code === 4001 ? 'Request rejected in wallet.' : e?.message ?? 'Connection failed.');
      }
    },
    [reset, switchToElysium],
  );

  const disconnect = useCallback(() => {
    if (active && active !== window.ethereum) resetWalletConnect();
    active = null;
    setProv(null);
    reset();
  }, [reset]);

  return { address, step, error, wrongChain, connect, connectWith, cancelPick, disconnect, switchToElysium };
}

export type Wallet = ReturnType<typeof useWallet>;

export const shortAddr = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
