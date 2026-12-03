import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import AppNavbar, { tabs, type Tab } from './AppNavbar';
import SwapCard from './SwapCard';
import StakeCard from './StakeCard';
import VaultPanel from './VaultPanel';
import MarketPanel, { prefetchMarket } from './MarketPanel';
import BridgeCard from './BridgeCard';
import TokenPage from './TokenPage';
import WalletPicker from './WalletPicker';
import { useWallet } from './useWallet';

const copy: Record<'Portfolio', { title: string; body: string }> = {
  Portfolio: { title: 'Portfolio', body: 'Your nUSD balance, staked positions and rewards.' },
};

// /app (Market), /app/market, /app/swap, /app/bridge, /app/stake, /app/vault, /app/portfolio
// /app/token/{address} opens a token chart (under the Market tab)
const tabFromPath = (): Tab => {
  const seg = window.location.pathname.split('/')[2]?.toLowerCase();
  if (seg === 'token') return 'Market';
  return tabs.find((t) => t.toLowerCase() === seg) ?? 'Market';
};
const tokenFromPath = (): string | null => {
  const [, , seg, addr] = window.location.pathname.split('/');
  return seg === 'token' && /^0x[0-9a-fA-F]{40}$/.test(addr ?? '') ? addr.toLowerCase() : null;
};

export default function AppPage() {
  const [tab, setTab] = useState<Tab>(tabFromPath);
  const [token, setToken] = useState<string | null>(tokenFromPath);
  const [preset, setPreset] = useState<{ address: string; side: 'buy' | 'sell'; n: number } | null>(null);
  const wallet = useWallet();

  useEffect(() => {
    prefetchMarket();
  }, []);

  useEffect(() => {
    const onPop = () => {
      setTab(tabFromPath());
      setToken(tokenFromPath());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const go = (t: Tab) => {
    setTab(t);
    setToken(null);
    const path = `/app/${t.toLowerCase()}`;
    if (window.location.pathname !== path) window.history.pushState(null, '', path);
  };

  const openToken = (address: string) => {
    setTab('Market');
    setToken(address.toLowerCase());
    window.history.pushState(null, '', `/app/token/${address.toLowerCase()}`);
    window.scrollTo({ top: 0 });
  };

  return (
    <main className="min-h-screen bg-[#EEF5FB]">
      <AppNavbar tab={tab} onTab={go} wallet={wallet} />

      <section className={`mx-auto px-3 pt-12 md:pt-20 pb-24 ${tab === 'Market' ? 'max-w-[880px]' : tab === 'Vault' ? 'max-w-[640px]' : 'max-w-[480px]'}`}>
        <motion.div
          key={token ?? tab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {tab === 'Market' && token ? (
            <TokenPage
              address={token}
              onBack={() => go('Market')}
              onTrade={(side) => {
                setPreset({ address: token, side, n: Date.now() });
                go('Swap');
              }}
            />
          ) : tab === 'Market' ? (
            <MarketPanel onOpen={openToken} />
          ) : tab === 'Bridge' ? (
            <BridgeCard wallet={wallet} />
          ) : tab === 'Swap' ? (
            <SwapCard wallet={wallet} preset={preset} />
          ) : tab === 'Stake' ? (
            <StakeCard wallet={wallet} />
          ) : tab === 'Vault' ? (
            <VaultPanel wallet={wallet} />
          ) : (
            <div className="rounded-[2rem] bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <h1 className="text-3xl tracking-[-0.02em] text-[#0B2A4A]">{copy[tab].title}</h1>
              <p className="mt-3 text-[#4A6585]">{copy[tab].body}</p>
              <div className="mt-8 rounded-2xl bg-[#EEF5FB] px-5 py-4 text-sm text-[#4A6585]">
                Coming soon — contracts are not live yet.
              </div>
            </div>
          )}
        </motion.div>
      </section>
      <WalletPicker wallet={wallet} />
    </main>
  );
}
