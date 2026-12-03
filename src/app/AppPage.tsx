import { useState } from 'react';
import { motion } from 'motion/react';
import AppNavbar, { type Tab } from './AppNavbar';
import SwapCard from './SwapCard';
import { useWallet } from './useWallet';

const copy: Record<Exclude<Tab, 'Swap'>, { title: string; body: string }> = {
  Stake: { title: 'Stake rUSD', body: 'Deposit rUSD into Smart Vaults and earn stable yield.' },
  Portfolio: { title: 'Portfolio', body: 'Your rUSD balance, staked positions and rewards.' },
};

export default function AppPage() {
  const [tab, setTab] = useState<Tab>('Swap');
  const wallet = useWallet();

  return (
    <main className="min-h-screen bg-[#EEF5FB]">
      <AppNavbar tab={tab} onTab={setTab} wallet={wallet} />

      <section className="mx-auto max-w-[480px] px-3 pt-12 md:pt-20 pb-24">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {tab === 'Swap' ? (
            <SwapCard wallet={wallet} />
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
    </main>
  );
}
