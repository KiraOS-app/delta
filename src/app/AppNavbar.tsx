import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Check, Loader2, LogOut, Wallet } from 'lucide-react';
import Logo from '../components/Logo';
import { shortAddr, type Wallet as WalletState } from './useWallet';

export const tabs = ['Market', 'Swap', 'Bridge', 'Stake', 'Vault', 'Portfolio'] as const;
export type Tab = (typeof tabs)[number];

export default function AppNavbar({ tab, onTab, wallet: w }: { tab: Tab; onTab: (t: Tab) => void; wallet: WalletState }) {
  const [menu, setMenu] = useState(false);
  const busy = w.step === 'connecting' || w.step === 'signing';

  return (
    <div className="sticky top-0 z-30 px-3 md:px-5 pt-3 md:pt-5">
      <nav className="mx-auto max-w-[1536px] flex items-center justify-between gap-3 rounded-full bg-white/80 backdrop-blur-xl border border-[rgba(11,42,74,0.06)] pl-5 pr-2 py-2 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <a href="/" className="flex items-center gap-2 text-[#0B2A4A]" aria-label="Back to home">
          <ArrowLeft className="w-4 h-4 text-[#4A6585]" />
          <Logo markClass="bg-[#8EE8F0]" size="w-6 h-6" />
        </a>

        <ul className="hidden lg:flex items-center gap-1 rounded-full bg-[#EEF5FB] p-1">
          {tabs.map((t) => (
            <li key={t}>
              <button
                type="button"
                onClick={() => onTab(t)}
                className={`relative rounded-full px-4 py-2 text-sm transition-colors ${
                  tab === t ? 'text-[#0B2A4A]' : 'text-[#4A6585] hover:text-[#0B2A4A]'
                }`}
              >
                {tab === t && (
                  <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-white shadow-sm" />
                )}
                <span className="relative">{t}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="relative">
          {w.step === 'verified' && w.address ? (
            <button
              type="button"
              onClick={() => setMenu((m) => !m)}
              className="flex items-center gap-2 rounded-full bg-[#8EE8F0] pl-4 pr-1.5 py-1.5 text-sm text-[#0B2A4A]"
            >
              {shortAddr(w.address)}
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0B2A4A]/10">
                <Check className="w-4 h-4" />
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={w.connect}
              disabled={busy}
              className="flex items-center gap-2 rounded-full bg-[#8EE8F0] pl-4 pr-1.5 py-1.5 text-sm text-[#0B2A4A] transition-colors hover:bg-[#6FDCE8] disabled:opacity-80"
            >
              {w.step === 'connecting' ? 'Approve in wallet (1/2)' : w.step === 'signing' ? 'Sign to verify (2/2)' : 'Connect Wallet'}
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0B2A4A]/10">
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
              </span>
            </button>
          )}

          {menu && w.address && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[rgba(11,42,74,0.08)] p-2 shadow-lg">
              <p className="px-3 py-2 text-xs text-[#4A6585]">Verified wallet</p>
              {w.wrongChain && (
                <button
                  type="button"
                  onClick={w.switchToElysium}
                  className="w-full text-left rounded-xl px-3 py-2 text-sm text-amber-700 hover:bg-amber-50"
                >
                  Switch to Elysium
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  w.disconnect();
                  setMenu(false);
                }}
                className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-[#0B2A4A] hover:bg-[#EEF5FB]"
              >
                <LogOut className="w-4 h-4" /> Disconnect
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile tabs */}
      <ul className="lg:hidden mt-2 mx-auto flex gap-1 rounded-full bg-white/80 backdrop-blur-xl p-1 w-fit max-w-full overflow-x-auto [scrollbar-width:none]">
        {tabs.map((t) => (
          <li key={t} className="shrink-0">
            <button
              type="button"
              onClick={() => onTab(t)}
              className={`rounded-full px-3 py-1.5 text-sm ${tab === t ? 'bg-[#EEF5FB] text-[#0B2A4A]' : 'text-[#4A6585]'}`}
            >
              {t}
            </button>
          </li>
        ))}
      </ul>

      {(w.error || (w.step === 'verified' && w.wrongChain)) && (
        <p className="mx-auto max-w-[1536px] mt-2 text-center text-sm text-[#4A6585]">
          {w.error ?? 'Your wallet is not on Elysium. Open the wallet menu to switch.'}
        </p>
      )}
    </div>
  );
}
