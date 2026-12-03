import { useEffect, useState } from 'react';
import { ArrowUpRight, QrCode, Wallet as WalletIcon, X } from 'lucide-react';
import { WC_PROJECT_ID, deepLinks, getDetected, isMobile, onDetectedChange, type DetectedWallet } from './wallets';
import type { Wallet } from './useWallet';

export default function WalletPicker({ wallet }: { wallet: Wallet }) {
  const [list, setList] = useState<DetectedWallet[]>(getDetected);

  useEffect(() => {
    const off = onDetectedChange(() => setList(getDetected()));
    return () => {
      off();
    };
  }, []);

  if (wallet.step !== 'picking') return null;
  const mobileNoWallet = isMobile() && list.length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B2A4A]/40 backdrop-blur-sm" onClick={wallet.cancelPick}>
      <div className="w-full sm:max-w-sm rounded-t-[2rem] sm:rounded-[2rem] bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-lg text-[#0B2A4A]">Connect a wallet</h2>
          <button type="button" onClick={wallet.cancelPick} aria-label="Close" className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-[#EEF5FB]">
            <X className="w-5 h-5 text-[#4A6585]" />
          </button>
        </div>

        <ul className="space-y-2">
          {list.map((w) => (
            <li key={w.id}>
              <button
                type="button"
                onClick={() => wallet.connectWith({ kind: 'injected', provider: w.provider })}
                className="w-full flex items-center gap-3 rounded-2xl bg-[#EEF5FB] px-4 py-3 text-left text-[#0B2A4A] hover:bg-[#E3EEF8]"
              >
                {w.icon ? (
                  <img src={w.icon} alt="" className="w-8 h-8 rounded-lg" />
                ) : (
                  <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-white">
                    <WalletIcon className="w-4 h-4 text-[#4A6585]" />
                  </span>
                )}
                <span className="flex-1">{w.name}</span>
                <span className="text-xs text-[#4A6585]">Detected</span>
              </button>
            </li>
          ))}

          <li>
            <button
              type="button"
              disabled={!WC_PROJECT_ID}
              onClick={() => wallet.connectWith({ kind: 'walletconnect' })}
              className="w-full flex items-center gap-3 rounded-2xl bg-[#EEF5FB] px-4 py-3 text-left text-[#0B2A4A] hover:bg-[#E3EEF8] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#3B99FC]">
                <QrCode className="w-4 h-4 text-white" />
              </span>
              <span className="flex-1">
                WalletConnect
                <span className="block text-xs text-[#4A6585]">{WC_PROJECT_ID ? 'Scan with a mobile wallet' : 'Not available yet'}</span>
              </span>
            </button>
          </li>
        </ul>

        {mobileNoWallet && (
          <div className="mt-5">
            <p className="text-sm text-[#4A6585]">No wallet in this browser. Open NEREO inside your wallet app:</p>
            <ul className="mt-2 grid grid-cols-2 gap-2">
              {deepLinks().map((d) => (
                <li key={d.name}>
                  <a href={d.href} className="flex items-center justify-between gap-2 rounded-2xl border border-[rgba(11,42,74,0.1)] px-3 py-2.5 text-sm text-[#0B2A4A] hover:bg-[#EEF5FB]">
                    {d.name}
                    <ArrowUpRight className="w-4 h-4 text-[#4A6585]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!mobileNoWallet && list.length === 0 && (
          <p className="mt-4 text-sm text-[#4A6585]">No browser wallet found. Install MetaMask, Rabby or another EVM wallet, or use WalletConnect.</p>
        )}

        <p className="mt-5 text-xs text-[#4A6585] leading-relaxed">
          After connecting you'll sign a short message to verify ownership. It's free and sends no transaction.
        </p>
        <p className="mt-2 text-xs text-[#4A6585] leading-relaxed">
          By connecting you agree to the{' '}
          <a href="/terms" target="_blank" className="underline">Terms of Use</a> and{' '}
          <a href="/risk" target="_blank" className="underline">Risk Disclosure</a>.
        </p>
      </div>
    </div>
  );
}
