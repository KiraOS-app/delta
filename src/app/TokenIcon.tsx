import { useState } from 'react';

/**
 * Token icons. nUSD ships with the site; USDC loads the standard token icon
 * from the Trust Wallet assets repo. Anything missing falls back to a
 * coloured initial badge.
 */
const ICONS: Record<string, string> = {
  nUSD: '/tokens/nusd.png',
  HYPE: 'https://assets.relay.link/icons/999/light.png', // Hyperliquid mark, from Relay's chain icons
  NRO: '/tokens/nro.png',
  USDC: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48/logo.png',
};

const FALLBACK: Record<string, { bg: string; label: string }> = {
  nUSD: { bg: 'bg-linear-to-br from-[#0E6BC2] to-[#3FC6EA]', label: 'n$' },
  USDC: { bg: 'bg-[#2775CA]', label: '$' },
  NRO: { bg: 'bg-[#D4A64A]', label: 'N' },
  HYPE: { bg: 'bg-[#0B2A4A]', label: 'H' },
};

export default function TokenIcon({
  symbol,
  size = 'w-7 h-7',
  src: custom,
}: {
  symbol: string;
  size?: string;
  src?: string | null;
}) {
  const [broken, setBroken] = useState(false);
  const src = custom || ICONS[symbol];
  if (src && !broken) {
    return (
      <img
        src={src}
        alt=""
        onError={() => setBroken(true)}
        className={`${size} rounded-full object-cover shrink-0`}
      />
    );
  }
  const f = FALLBACK[symbol] ?? { bg: 'bg-[#4A6585]', label: symbol.slice(0, 1) };
  return (
    <span className={`flex items-center justify-center ${size} rounded-full text-[10px] text-white shrink-0 ${f.bg}`}>
      {f.label}
    </span>
  );
}
