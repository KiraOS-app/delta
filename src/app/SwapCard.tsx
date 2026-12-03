import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, CheckCircle2, ChevronDown, Loader2, Search, Settings2, X } from 'lucide-react';
import { RATES, SWAP_FEE_BPS, SWAP_ROUTER, TOKENS } from './config';
import { getProvider, type Wallet } from './useWallet';
import TokenIcon from './TokenIcon';
import { explorerTx } from './relayChains';
import { allowance, mintData, previewMint, previewRedeem, redeemData } from './nusd';
import {
  ZERO,
  KNTQ_ADDRESS,
  getQuotePrices,
  approveData,
  balanceOf,
  buildSwapTx,
  fromUnits,
  getPool,
  listMontra,
  needsApproval,
  quoteExactIn,
  searchMontra,
  toUnits,
  waitForTx,
  type MontraToken,
} from './montra';

/**
 * Swap
 * - Any Montra token <-> its pair (HYPE or KNTQ): live on-chain quote and a real
 *   swap through Montra's LaunchRouter on Elysium.
 * - USDC <-> nUSD: NUSDMinter on Elysium (mint 1:1 / redeem 1:1, live preview from the contract).
 * - NEREO -> nUSD: preview until NEREO has a price.
 */
type Tok = {
  symbol: string;
  name: string;
  address: string; // ZERO for native HYPE
  decimals: number;
  image?: string | null;
  priceUsd?: number | null;
  quote?: { address: string; symbol: string; decimals: number } | null; // set for Montra tokens
  nereo?: boolean; // nUSD / NEREO (NEREO's own tokens)
};

const HYPE: Tok = { symbol: 'HYPE', name: 'Hyperliquid (native gas)', address: ZERO, decimals: 18 };
const USDC: Tok = { symbol: 'USDC', name: TOKENS.USDC.name, address: TOKENS.USDC.address, decimals: 6 };
const NUSD: Tok = { symbol: 'nUSD', name: TOKENS.nUSD.name, address: TOKENS.nUSD.address, decimals: 18 };
const NEREO: Tok = { symbol: 'NEREO', name: TOKENS.NEREO.name, address: TOKENS.NEREO.address, decimals: 18, nereo: true };
const KNTQ: Tok = { symbol: 'KNTQ', name: 'Kinetiq', address: KNTQ_ADDRESS, decimals: 18 };
const BASE: Tok[] = [HYPE, USDC, NUSD, NEREO, KNTQ];
const USDC_USD = 1; // USDC is priced at $1; nUSD follows USDC

const SLIPPAGES = [0.5, 1, 3, 5];

const fromMontra = (m: MontraToken): Tok => ({
  symbol: m.symbol,
  name: m.name,
  address: m.address.toLowerCase(),
  decimals: 18,
  image: m.imageUrl,
  priceUsd: m.priceUsd ?? null,
  quote: m.quote
    ? { address: (m.quote.address || ZERO).toLowerCase(), symbol: m.quote.symbol, decimals: m.quote.decimals ?? 18 }
    : { address: ZERO, symbol: 'HYPE', decimals: 18 },
});

const quoteTok = (t: Tok): Tok =>
  t.quote!.address === ZERO
    ? HYPE
    : { symbol: t.quote!.symbol, name: t.quote!.symbol, address: t.quote!.address, decimals: t.quote!.decimals };

const same = (a: Tok, b: Tok) => a.address === b.address && a.symbol === b.symbol;

// ---------------------------------------------------------------------------
function TokenPicker({
  open,
  onClose,
  onPick,
  exclude,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (t: Tok) => void;
  exclude: Tok;
}) {
  const [q, setQ] = useState('');
  const [list, setList] = useState<Tok[]>([]);
  const [found, setFound] = useState<Tok[] | null>(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [prices, setPrices] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!open) return;
    getQuotePrices()
      .then(setPrices)
      .catch(() => {});
  }, [open]);

  // HYPE / KNTQ from Montra's quote prices; USDC $1; nUSD follows USDC
  const priceOf = (t: Tok): number | null | undefined => {
    if (t.symbol === 'USDC' || t.symbol === 'nUSD') return USDC_USD;
    if (!t.quote && prices[t.address] !== undefined) return prices[t.address];
    return t.priceUsd;
  };

  useEffect(() => {
    if (!open || list.length) return;
    setLoading(true);
    listMontra('trending', 1)
      .then((r) => {
        setList(r.tokens.map(fromMontra));
        setPages(r.pages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open, list.length]);

  useEffect(() => {
    const s = q.trim();
    if (s.length < 2) {
      setFound(null);
      return;
    }
    const t = setTimeout(() => {
      searchMontra(s)
        .then((r) => setFound(r.map(fromMontra)))
        .catch(() => {
          const low = s.toLowerCase();
          setFound(list.filter((x) => x.symbol.toLowerCase().includes(low) || x.name.toLowerCase().includes(low)));
        });
    }, 300);
    return () => clearTimeout(t);
  }, [q, list]);

  if (!open) return null;
  const low = q.trim().toLowerCase();
  const base = BASE.filter((t) => !same(t, exclude) && (!low || t.symbol.toLowerCase().includes(low) || t.name.toLowerCase().includes(low)));
  const montra = (found ?? list).filter((t) => !same(t, exclude));

  const Row = ({ t }: { t: Tok }) => (
    <li>
      <button
        type="button"
        onClick={() => {
          onPick(t);
          onClose();
          setQ('');
        }}
        className="w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-[#EEF5FB]"
      >
        <TokenIcon key={t.image ?? t.symbol} symbol={t.symbol} src={t.image} size="w-9 h-9" />
        <span className="min-w-0 flex-1">
          <span className="block text-[#0B2A4A] truncate">{t.symbol}</span>
          <span className="block text-xs text-[#4A6585] truncate">
            {t.name}
            {t.quote ? ` · ${t.quote.symbol} pair` : ''}
          </span>
        </span>
        {typeof priceOf(t) === 'number' && (
          <span className="text-sm text-[#4A6585] whitespace-nowrap">
            ${(priceOf(t) as number) < 1 && t.symbol !== 'USDC' && t.symbol !== 'nUSD'
              ? (priceOf(t) as number).toPrecision(3)
              : (priceOf(t) as number).toFixed(2)}
          </span>
        )}
      </button>
    </li>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B2A4A]/40 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full sm:max-w-md max-h-[85vh] flex flex-col rounded-t-[2rem] sm:rounded-[2rem] bg-white p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-2 pb-3">
          <h2 className="text-lg text-[#0B2A4A]">Select a token</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-[#EEF5FB]">
            <X className="w-5 h-5 text-[#4A6585]" />
          </button>
        </div>
        <label className="flex items-center gap-2 rounded-full bg-[#EEF5FB] px-4 py-3">
          <Search className="w-4 h-4 text-[#4A6585]" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or symbol"
            className="w-full min-w-0 bg-transparent text-[16px] text-[#0B2A4A] outline-none placeholder:text-[#4A6585]/60"
          />
        </label>
        <div className="mt-3 overflow-y-auto overscroll-contain -mx-1 px-1">
          {base.length > 0 && (
            <>
              <ul>{base.map((t) => <Row key={t.symbol} t={t} />)}</ul>
            </>
          )}
          {loading && montra.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-[#4A6585]">
              <Loader2 className="inline w-4 h-4 animate-spin mr-2" />
              Loading tokens…
            </p>
          ) : (
            <ul>{montra.map((t) => <Row key={t.address} t={t} />)}</ul>
          )}
          {!found && page < pages && (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setLoading(true);
                listMontra('trending', page + 1)
                  .then((r) => {
                    setList((prev) => {
                      const seen = new Set(prev.map((x) => x.address));
                      return [...prev, ...r.tokens.map(fromMontra).filter((x) => !seen.has(x.address))];
                    });
                    setPage(page + 1);
                    setPages(r.pages);
                  })
                  .finally(() => setLoading(false));
              }}
              className="mx-auto my-3 block rounded-full bg-[#EEF5FB] px-5 py-2 text-sm text-[#0B2A4A]"
            >
              {loading ? 'Loading…' : 'Load more'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
export default function SwapCard({
  wallet,
  preset,
}: {
  wallet: Wallet;
  preset?: { address: string; side: 'buy' | 'sell'; n: number } | null;
}) {
  const [pay, setPay] = useState<Tok>(USDC);
  const [recv, setRecv] = useState<Tok>(NUSD);
  const [amount, setAmount] = useState('');
  const [picker, setPicker] = useState<'pay' | 'recv' | null>(null);
  const [settings, setSettings] = useState(false);
  const [slippage, setSlippage] = useState(1);
  const [quote, setQuote] = useState<{ out: bigint; state: 'idle' | 'loading' | 'ok' | 'error'; msg?: string }>({
    out: BigInt(0),
    state: 'idle',
  });
  const [bal, setBal] = useState<bigint | null>(null);
  const [run, setRun] = useState<{ state: 'idle' | 'working' | 'done' | 'error'; msg: string; link?: string | null }>({ state: 'idle', msg: '' });
  const qid = useRef(0);

  // Opened from a token page: preload the pair (buy = pay with its quote asset)
  useEffect(() => {
    if (!preset) return;
    let alive = true;
    fetch(`https://api.montramarkets.xyz/api/tokens/${preset.address}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (!alive) return;
        const t = fromMontra((j.token ?? j.card ?? j) as MontraToken);
        const q = quoteTok(t);
        if (preset.side === 'buy') {
          setPay(q);
          setRecv(t);
        } else {
          setPay(t);
          setRecv(q);
        }
        setAmount('');
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [preset]);

  // Which route serves this pair?
  const route = useMemo(() => {
    if (pay.quote && recv.address === pay.quote.address) return { kind: 'montra' as const, token: pay, buy: false };
    if (recv.quote && pay.address === recv.quote.address) return { kind: 'montra' as const, token: recv, buy: true };
    if (recv.symbol === 'nUSD' && pay.symbol === 'USDC') return { kind: 'nusd' as const, mint: true };
    if (pay.symbol === 'nUSD' && recv.symbol === 'USDC') return { kind: 'nusd' as const, mint: false };
    if (recv.symbol === 'nUSD' && pay.symbol === 'NEREO') return { kind: 'nereo' as const };
    return { kind: 'none' as const };
  }, [pay, recv]);

  // Keep every pick on a working route:
  //  - a Montra token gets its pair (HYPE / KNTQ) on the other side
  //  - nUSD is received for USDC or NEREO
  const pick = (side: 'pay' | 'recv', t: Tok) => {
    const other = side === 'pay' ? recv : pay;
    const setSide = side === 'pay' ? setPay : setRecv;
    const setOther = side === 'pay' ? setRecv : setPay;
    if (same(t, other)) {
      setOther(side === 'pay' ? pay : recv); // picked the other side's token: flip
      setSide(t);
      return;
    }
    setSide(t);
    const fits = (a: Tok, b: Tok) =>
      (a.quote && b.address === a.quote.address) ||
      (b.quote && a.address === b.quote.address) ||
      (a.symbol === 'nUSD' && (b.symbol === 'USDC' || b.symbol === 'NEREO')) ||
      (b.symbol === 'nUSD' && (a.symbol === 'USDC' || a.symbol === 'NEREO'));
    if (fits(t, other)) return;
    if (t.quote) setOther(quoteTok(t));
    else if (t.symbol === 'nUSD') setOther(USDC);
    else if (t.symbol === 'USDC' || t.symbol === 'NEREO') setOther(NUSD);
  };

  const units = toUnits(amount, pay.decimals);
  const connected = wallet.step === 'verified' && !!wallet.address;
  const busy = wallet.step === 'connecting' || wallet.step === 'signing';

  // Balance of the pay token
  useEffect(() => {
    setBal(null);
    if (!connected || pay.nereo || !pay.address) return;
    let alive = true;
    balanceOf(pay.address, wallet.address!)
      .then((b) => alive && setBal(b))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [connected, pay.address, pay.nereo, wallet.address, run.state]);

  // Quote
  useEffect(() => {
    const id = ++qid.current;
    if (!units) {
      setQuote({ out: BigInt(0), state: 'idle' });
      return;
    }
    if (route.kind === 'nusd') {
      setQuote((q) => ({ ...q, state: 'loading' }));
      const t = setTimeout(async () => {
        try {
          const r = route.mint ? await previewMint(units) : await previewRedeem(units);
          if (id === qid.current) setQuote({ out: r.out, state: 'ok' });
        } catch {
          if (id === qid.current) setQuote({ out: BigInt(0), state: 'error', msg: 'Could not get a quote' });
        }
      }, 250);
      return () => clearTimeout(t);
    }
    if (route.kind === 'nereo') {
      const rate = RATES[pay.symbol as 'USDC' | 'NEREO'];
      if (rate === null || rate === undefined) {
        setQuote({ out: BigInt(0), state: 'error', msg: `${pay.symbol} price not available yet` });
        return;
      }
      const v = Number(amount) * rate * (1 - SWAP_FEE_BPS / 10_000);
      setQuote({ out: toUnits(v.toFixed(18).replace(/\.?0+$/, ''), recv.decimals) ?? BigInt(0), state: 'ok' });
      return;
    }
    if (route.kind !== 'montra') {
      setQuote({ out: BigInt(0), state: 'error', msg: 'No direct route for this pair' });
      return;
    }
    setQuote((q) => ({ ...q, state: 'loading' }));
    const t = setTimeout(async () => {
      try {
        const pool = await getPool(route.token.address);
        const out = await quoteExactIn(pool, route.buy, units);
        if (id === qid.current) setQuote({ out, state: 'ok' });
      } catch {
        if (id === qid.current) setQuote({ out: BigInt(0), state: 'error', msg: 'Could not get a quote from Montra' });
      }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [units?.toString(), route, pay.symbol, recv.decimals]);

  const minOut = (quote.out * BigInt(Math.round((100 - slippage) * 100))) / BigInt(10_000);

  async function executeNusd() {
    const eth = getProvider();
    if (!eth || !units || route.kind !== 'nusd' || !wallet.address) return;
    try {
      const fresh = route.mint ? (await previewMint(units)).out : (await previewRedeem(units)).out;
      const min = (fresh * BigInt(Math.round((100 - slippage) * 100))) / BigInt(10_000);
      // USDC is pulled on mint; nUSD is burned on redeem — both need an allowance for the minter
      if ((await allowance(pay.address, wallet.address, SWAP_ROUTER)) < units) {
        setRun({ state: 'working', msg: `Approve ${pay.symbol} in wallet…` });
        const h = (await eth.request({
          method: 'eth_sendTransaction',
          params: [{ from: wallet.address, to: pay.address, data: approveData(SWAP_ROUTER, units) }],
        })) as string;
        setRun({ state: 'working', msg: 'Waiting for approval…' });
        await waitForTx(h);
      }
      setRun({ state: 'working', msg: `Confirm ${route.mint ? 'mint' : 'redeem'} in wallet…` });
      const data = route.mint ? mintData(units, wallet.address, min) : redeemData(units, wallet.address, min);
      const hash = (await eth.request({
        method: 'eth_sendTransaction',
        params: [{ from: wallet.address, to: SWAP_ROUTER, data }],
      })) as string;
      setRun({ state: 'working', msg: route.mint ? 'Minting nUSD…' : 'Redeeming USDC…' });
      await waitForTx(hash);
      setRun({
        state: 'done',
        msg: `Swapped ${amount} ${pay.symbol} for ${fromUnits(fresh, recv.decimals)} ${recv.symbol}.`,
        link: await explorerTx(99901, hash),
      });
      setAmount('');
    } catch (e: any) {
      setRun({ state: 'error', msg: e?.code === 4001 ? 'Request rejected in wallet.' : e?.message ?? 'Swap failed.' });
    }
  }

  async function execute() {
    const eth = getProvider();
    if (!eth || !units || route.kind !== 'montra' || !wallet.address) return;
    try {
      const pool = await getPool(route.token.address);
      const fresh = await quoteExactIn(pool, route.buy, units);
      const min = (fresh * BigInt(Math.round((100 - slippage) * 100))) / BigInt(10_000);

      const spender = await needsApproval(pay.address, wallet.address, units);
      if (spender) {
        setRun({ state: 'working', msg: `Approve ${pay.symbol} in wallet…` });
        const h = (await eth.request({
          method: 'eth_sendTransaction',
          params: [{ from: wallet.address, to: pay.address, data: approveData(spender, units) }],
        })) as string;
        setRun({ state: 'working', msg: 'Waiting for approval…' });
        await waitForTx(h);
      }

      setRun({ state: 'working', msg: 'Confirm swap in wallet…' });
      const tx = await buildSwapTx(pool, route.buy, units, min, wallet.address, pay.address === ZERO);
      const hash = (await eth.request({
        method: 'eth_sendTransaction',
        params: [{ from: wallet.address, ...tx }],
      })) as string;
      setRun({ state: 'working', msg: 'Swapping…' });
      await waitForTx(hash);
      setRun({
        state: 'done',
        msg: `Swapped ${amount} ${pay.symbol} for ${fromUnits(fresh, recv.decimals)} ${recv.symbol}.`,
        link: await explorerTx(99901, hash),
      });
      setAmount('');
    } catch (e: any) {
      setRun({ state: 'error', msg: e?.code === 4001 ? 'Request rejected in wallet.' : e?.message ?? 'Swap failed.' });
    }
  }

  let cta: { label: string; disabled: boolean; onClick?: () => void };
  if (!connected) cta = { label: busy ? 'Verify in wallet…' : 'Connect Wallet', disabled: busy, onClick: wallet.connect };
  else if (wallet.wrongChain) cta = { label: 'Switch to Elysium', disabled: false, onClick: wallet.switchToElysium };
  else if (!units) cta = { label: 'Enter an amount', disabled: true };
  else if (bal !== null && units > bal) cta = { label: `Not enough ${pay.symbol}`, disabled: true };
  else if (run.state === 'working') cta = { label: run.msg, disabled: true };
  else if (route.kind === 'none') cta = { label: 'No route for this pair', disabled: true };
  else if (route.kind === 'nereo') cta = { label: '$NEREO → nUSD opens soon', disabled: true };
  else if (quote.state === 'loading') cta = { label: 'Getting quote…', disabled: true };
  else if (quote.state !== 'ok') cta = { label: quote.msg ?? 'No quote', disabled: true };
  else cta = { label: `Swap ${pay.symbol} → ${recv.symbol}`, disabled: false, onClick: route.kind === 'nusd' ? executeNusd : execute };

  const Chip = ({ t, side }: { t: Tok; side: 'pay' | 'recv' }) => (
    <button
      type="button"
      onClick={() => setPicker(side)}
      className="shrink-0 flex items-center gap-2 rounded-full bg-white pl-1.5 pr-3 py-1.5 text-[#0B2A4A] shadow-sm hover:shadow whitespace-nowrap max-w-[11rem]"
    >
      <TokenIcon key={t.image ?? t.symbol} symbol={t.symbol} src={t.image} />
      <span className="truncate">{t.symbol}</span>
      <ChevronDown className="w-4 h-4 text-[#4A6585] shrink-0" />
    </button>
  );

  const outText = quote.state === 'ok' && quote.out > BigInt(0) ? fromUnits(quote.out, recv.decimals) : '0.00';
  const rateText =
    quote.state === 'ok' && units && quote.out > BigInt(0)
      ? `1 ${pay.symbol} ≈ ${(
          Number(fromUnits(quote.out, recv.decimals, 12).replace(/,/g, '')) / Number(amount)
        ).toLocaleString('en-US', { maximumSignificantDigits: 6 })} ${recv.symbol}`
      : '—';

  return (
    <div className="rounded-[2rem] bg-white p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      <div className="flex items-center justify-between px-4 pt-3 pb-4">
        <h1 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">Swap</h1>
        <button
          type="button"
          onClick={() => setSettings((v) => !v)}
          aria-label="Slippage settings"
          className="flex items-center justify-center w-10 h-10 rounded-full text-[#4A6585] hover:bg-[#EEF5FB]"
        >
          <Settings2 className="w-5 h-5" />
        </button>
      </div>

      {settings && (
        <div className="mx-1 mb-3 flex items-center justify-between gap-2 rounded-2xl bg-[#EEF5FB] px-4 py-3 text-sm">
          <span className="text-[#4A6585]">Max slippage</span>
          <div className="flex gap-1">
            {SLIPPAGES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSlippage(s)}
                className={`rounded-full px-3 py-1.5 ${slippage === s ? 'bg-[#8EE8F0] text-[#0B2A4A]' : 'text-[#0B2A4A] hover:bg-white'}`}
              >
                {s}%
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Pay */}
      <div className="rounded-[1.5rem] bg-[#EEF5FB] p-5">
        <div className="flex items-center justify-between text-sm text-[#4A6585]">
          <span>You pay</span>
          <span className="flex items-center gap-2">
            Balance: {bal !== null ? fromUnits(bal, pay.decimals, 4) : '—'}
            {bal !== null && bal > BigInt(0) && pay.address !== ZERO && (
              <button type="button" onClick={() => setAmount(fromUnits(bal, pay.decimals, pay.decimals).replace(/,/g, ''))} className="rounded-full bg-white px-2 py-0.5 text-xs text-[#0B2A4A]">
                Max
              </button>
            )}
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <input
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              const v = e.target.value.replace(',', '.');
              if (/^\d*\.?\d*$/.test(v)) setAmount(v);
            }}
            className="w-full min-w-0 bg-transparent text-3xl md:text-4xl text-[#0B2A4A] outline-none placeholder:text-[#4A6585]/40"
            aria-label={`Amount of ${pay.symbol}`}
          />
          <Chip t={pay} side="pay" />
        </div>
      </div>

      <div className="relative h-2">
        <button
          type="button"
          aria-label="Flip tokens"
          onClick={() => {
            setPay(recv);
            setRecv(pay);
          }}
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-10 h-10 rounded-xl bg-white border-4 border-white shadow-sm text-[#0B2A4A] hover:rotate-180 transition-transform"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      </div>

      {/* Receive */}
      <div className="rounded-[1.5rem] bg-[#EEF5FB] p-5">
        <div className="flex items-center justify-between text-sm text-[#4A6585]">
          <span>You receive</span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <span className={`w-full min-w-0 text-3xl md:text-4xl truncate ${outText !== '0.00' ? 'text-[#0B2A4A]' : 'text-[#4A6585]/40'}`}>
            {quote.state === 'loading' ? <Loader2 className="w-7 h-7 animate-spin text-[#4A6585]" /> : outText}
          </span>
          <Chip t={recv} side="recv" />
        </div>
      </div>

      <dl className="px-4 py-4 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-[#4A6585]">Rate</dt>
          <dd className="text-[#0B2A4A] text-right">{rateText}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Slippage</dt>
          <dd className="text-[#0B2A4A]">{slippage}%</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#4A6585]">Minimum received</dt>
          <dd className="text-[#0B2A4A] text-right">{quote.state === 'ok' && units ? `${fromUnits(minOut, recv.decimals)} ${recv.symbol}` : '—'}</dd>
        </div>
        {route.kind === 'none' && !!units && <p className="pt-1 text-[#4A6585]">Nereo tokens trade against their pair (HYPE or KNTQ). Pick that as the other side</p>}
      </dl>

      <button
        type="button"
        disabled={cta.disabled}
        onClick={cta.onClick}
        className="w-full rounded-full bg-[#8EE8F0] py-4 text-[#0B2A4A] transition-colors hover:bg-[#6FDCE8] disabled:bg-[#EEF5FB] disabled:text-[#4A6585] disabled:cursor-not-allowed"
      >
        {run.state === 'working' ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            {run.msg}
          </span>
        ) : (
          cta.label
        )}
      </button>
      {run.state === 'done' && (
        <p className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm text-emerald-700">
          <CheckCircle2 className="w-4 h-4" /> {run.msg}
          {run.link && (
            <a href={run.link} target="_blank" rel="noopener noreferrer" className="underline text-[#0B2A4A]">
              View transaction
            </a>
          )}
        </p>
      )}
      {run.state === 'error' && <p className="mt-3 text-center text-sm text-rose-600">{run.msg}</p>}

      <TokenPicker
        open={picker !== null}
        onClose={() => setPicker(null)}
        exclude={picker === 'pay' ? recv : pay}
        onPick={(t) => picker && pick(picker, t)}
      />
    </div>
  );
}
