import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import TokenIcon from './TokenIcon';
import { ZERO, KNTQ_ADDRESS, balanceOf, fromUnits, getQuotePrices } from './montra';
import { TOKENS } from './config';
import type { Wallet } from './useWallet';
import OfficialBadge from './OfficialBadge';

/**
 * Portfolio: the connected wallet's balances on Elysium.
 * Core assets are read on-chain; Montra tokens come from Montra's holdings
 * endpoint and are then confirmed with an on-chain balanceOf.
 */
const API = 'https://api.montramarkets.xyz';

type Row = { symbol: string; name: string; address: string; decimals: number; image?: string | null; price: number | null; balance: bigint; montra?: boolean };

const CORE = [
  { symbol: 'HYPE', name: 'Hyperliquid', address: ZERO, decimals: 18 },
  { symbol: 'USDC', name: 'USD Coin', address: TOKENS.USDC.address, decimals: 6 },
  { symbol: 'nUSD', name: 'NEREO USD', address: TOKENS.nUSD.address, decimals: 18 },
  { symbol: 'KNTQ', name: 'Kinetiq', address: KNTQ_ADDRESS, decimals: 18 },
];

const toNum = (b: bigint, d: number) => Number(fromUnits(b, d, 8).replace(/,/g, ''));
const usd = (n: number) =>
  n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function PortfolioPanel({ wallet, onOpen }: { wallet: Wallet; onOpen: (address: string) => void }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(false);
  const owner = wallet.step === 'verified' ? wallet.address?.toLowerCase() ?? null : null;

  const load = useCallback(async () => {
    if (!owner) return;
    setLoading(true);
    setErr(false);
    try {
      const prices = await getQuotePrices().catch(() => ({}) as Record<string, number>);
      const core = await Promise.all(
        CORE.map(async (c) => ({
          ...c,
          balance: await balanceOf(c.address, owner).catch(() => BigInt(0)),
          price: c.symbol === 'USDC' || c.symbol === 'nUSD' ? 1 : prices[c.address.toLowerCase()] ?? null,
        })),
      );

      // Montra tokens the wallet holds
      let montra: Row[] = [];
      try {
        const r = await fetch(`${API}/api/wallets/${owner}/holdings?limit=100`);
        if (r.ok) {
          const j = await r.json();
          const list: any[] = Array.isArray(j) ? j : j.holdings ?? j.tokens ?? j.data ?? [];
          const cards = list
            .map((h) => h?.token ?? h)
            .filter((t) => t?.address)
            .slice(0, 60);
          montra = await Promise.all(
            cards.map(async (t: any) => ({
              symbol: t.symbol,
              name: t.name,
              address: String(t.address).toLowerCase(),
              decimals: 18,
              image: t.imageUrl,
              price: typeof t.priceUsd === 'number' ? t.priceUsd : null,
              balance: await balanceOf(String(t.address).toLowerCase(), owner).catch(() => BigInt(0)),
              montra: true,
            })),
          );
        }
      } catch {
        /* holdings are optional */
      }

      setRows([...core, ...montra.filter((m) => m.balance > BigInt(0))]);
    } catch {
      setErr(true);
    } finally {
      setLoading(false);
    }
  }, [owner]);

  useEffect(() => {
    setRows(null);
    load();
  }, [load]);

  if (!owner) {
    const busy = wallet.step === 'connecting' || wallet.step === 'signing';
    return (
      <div className="rounded-[2rem] bg-white p-8 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <h1 className="text-3xl tracking-[-0.02em] text-[#0B2A4A]">Portfolio</h1>
        <p className="mt-3 text-[#4A6585]">Connect your wallet to see your balances on Elysium.</p>
        <button
          type="button"
          disabled={busy}
          onClick={wallet.connect}
          className="mt-6 rounded-full bg-[#8EE8F0] px-6 py-3 text-[#0B2A4A] hover:bg-[#6FDCE8] disabled:opacity-60"
        >
          {busy ? 'Verify in wallet…' : 'Connect Wallet'}
        </button>
      </div>
    );
  }

  const valued = (rows ?? []).map((r) => ({ ...r, value: r.price !== null ? toNum(r.balance, r.decimals) * r.price : null }));
  const total = valued.reduce((a, r) => a + (r.value ?? 0), 0);
  const core = valued.filter((r) => !r.montra);
  const montra = valued.filter((r) => r.montra).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

  const List = ({ items }: { items: typeof valued }) => (
    <ul>
      {items.map((r) => (
        <li key={r.address + r.symbol}>
          <button
            type="button"
            disabled={!r.montra}
            onClick={() => r.montra && onOpen(r.address)}
            className="w-full flex items-center gap-3 px-3 md:px-4 py-3 border-t border-[rgba(11,42,74,0.06)] text-left enabled:hover:bg-[#EEF5FB]/60"
          >
            <TokenIcon key={r.image ?? r.symbol} symbol={r.symbol} src={r.image} size="w-9 h-9" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-[#0B2A4A] min-w-0"><span className="truncate">{r.symbol}</span><OfficialBadge address={r.address} /></span>
              <span className="block text-xs text-[#4A6585] truncate">{r.name}</span>
            </span>
            <span className="text-right">
              <span className="block text-[#0B2A4A] whitespace-nowrap">{fromUnits(r.balance, r.decimals, 4)}</span>
              <span className="block text-xs text-[#4A6585] whitespace-nowrap">{r.value !== null ? usd(r.value) : '—'}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="space-y-4">
      <div className="rounded-[2rem] bg-linear-to-br from-[#0B2A4A] via-[#0E4A7E] to-[#0E6BC2] p-6 md:p-8 text-white shadow-[0_12px_40px_rgba(14,107,194,0.2)]">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm text-white/70">Total balance on Elysium</p>
          <button type="button" onClick={load} aria-label="Refresh" className="flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <p className="mt-2 text-4xl md:text-5xl tracking-[-0.03em]">{rows ? usd(total) : '—'}</p>
        <p className="mt-2 text-xs text-white/60 break-all">{owner}</p>
      </div>

      <div className="rounded-[2rem] bg-white p-2 md:p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <h2 className="px-3 md:px-4 pt-2 pb-2 text-[#0B2A4A]">Assets</h2>
        {rows === null ? (
          <p className="px-4 py-8 text-center text-sm text-[#4A6585]">
            <Loader2 className="inline w-4 h-4 mr-2 animate-spin" />
            Loading balances…
          </p>
        ) : (
          <List items={core} />
        )}
      </div>

      {montra.length > 0 && (
        <div className="rounded-[2rem] bg-white p-2 md:p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h2 className="px-3 md:px-4 pt-2 pb-2 text-[#0B2A4A]">Tokens</h2>
          <List items={montra} />
        </div>
      )}

      {err && <p className="text-center text-sm text-rose-600">Could not load balances. Try refresh.</p>}
    </div>
  );
}
