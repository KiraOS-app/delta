import { useState } from 'react';
import { motion } from 'motion/react';
import AppNavbar, { type Tab } from './AppNavbar';

const copy: Record<Tab, { title: string; body: string }> = {
  Swap: { title: 'Swap USDC → rUSD', body: 'Convert Elysium USDC into rUSD, the RIVER dollar.' },
  Stake: { title: 'Stake rUSD', body: 'Deposit rUSD into Smart Vaults and earn stable yield.' },
  Portfolio: { title: 'Portfolio', body: 'Your rUSD balance, staked positions and rewards.' },
};

export default function AppPage() {
  const [tab, setTab] = useState<Tab>('Swap');
  const c = copy[tab];

  return (
    <main className="min-h-screen bg-[#f0f0f0]">
      <AppNavbar tab={tab} onTab={setTab} />

      <section className="mx-auto max-w-[480px] px-3 pt-16 md:pt-24 pb-24">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[2rem] bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
        >
          <h1 className="text-3xl tracking-[-0.02em] text-[#1E2A44]">{c.title}</h1>
          <p className="mt-3 text-[#5E6470]">{c.body}</p>
          <div className="mt-8 rounded-2xl bg-[#f0f0f0] px-5 py-4 text-sm text-[#5E6470]">
            Coming soon — contracts are not live yet.
          </div>
        </motion.div>
      </section>
    </main>
  );
}
