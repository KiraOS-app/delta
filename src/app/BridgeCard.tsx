import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, CheckCircle2, ChevronDown, Loader2, Search, X } from 'lucide-react';
import TokenIcon from './TokenIcon';
import { NATIVE } from './config';
import { chainIcon, explorerTx, useBridgeChains, type BridgeChain } from './relayChains';
import { ELYSIUM_CHAIN_ID, getProvider, type Wallet } from './useWallet';

/**
 * Bridge between any two EVM chains Relay supports (default: into Elysium).
 * 1. POST api.relay.link/quote for a live quote
 * 2. run each transaction step in the user's wallet (approve if needed, then deposit)
 * 3. poll Relay's status endpoint until the funds arrive
 */
const RELAY = 'https://api.relay.link';
const ELYSIUM_ID = 99901;
const DEFAULT_FROM = 999; // HyperEVM

type Asset = 'USDC' | 'NATIVE';

type Item = { key: string; label: string; sub?: string; icon: ReactNode };

/** Bottom sheet picker, same look as the Swap token picker. */
function PickerSheet({ title, items, onPick, onClose, search = true }: { title: string; items: Item[]; onPick: (key: string) => void; onClose: () => void; search?: boolean }) {
  const [q, setQ] = useState('');
  const low = q.trim().toLowerCase();
  const shown = low ? items.filter((i) => i.label.toLowerCase().includes(low) || (i.sub ?? '').toLowerCase().includes(low)) : items;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B2A4A]/40 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full sm:max-w-md max-h-[85vh] flex flex-col rounded-t-[2rem] sm:rounded-[2rem] bg-white p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-2 pb-3">
          <h2 className="text-lg text-[#0B2A4A]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-[#EEF5FB]">
            <X className="w-5 h-5 text-[#4A6585]" />
          </button>
        </div>
        {search && (
          <label className="flex items-center gap-2 rounded-full bg-[#EEF5FB] px-4 py-3">
            <Search className="w-4 h-4 text-[#4A6585]" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              className="w-full min-w-0 bg-transparent text-[16px] text-[#0B2A4A] outline-none placeholder:text-[#4A6585]/60"
            />
          </label>
        )}
        <ul className="mt-3 overflow-y-auto overscroll-contain -mx-1 px-1">
          {shown.map((i) => (
            <li key={i.key}>
              <button
                type="button"
                onClick={() => {
                  onPick(i.key);
                  onClose();
                }}
                className="w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-[#EEF5FB]"
              >
                {i.icon}
                <span className="min-w-0 flex-1">
                  <span className="block text-[#0B2A4A] truncate">{i.label}</span>
                  {i.sub && <span className="block text-xs text-[#4A6585] truncate">{i.sub}</span>}
                </span>
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="px-3 py-6 text-center text-sm text-[#4A6585]">Nothing found</li>}
        </ul>
      </div>
    </div>
  );
}

function ChainLogo({ c, size = 'w-7 h-7' }: { c: BridgeChain; size?: string }) {
  const [broken, setBroken] = useState(false);
  return broken ? (
    <span className={`flex items-center justify-center ${size} rounded-full bg-[#0B2A4A] text-[10px] text-white shrink-0`}>{c.name.slice(0, 1)}</span>
  ) : (
    <img src={c.icon} alt="" onError={() => setBroken(true)} className={`${size} rounded-full object-cover shrink-0 bg-white`} />
  );
}

/** Icon for a chain's native coin: HYPE / ETH get their own mark, others use the chain logo. */
function NativeIcon({ c, size = 'w-7 h-7' }: { c: BridgeChain; size?: string }) {
  if (c.native === 'HYPE') return <TokenIcon symbol="HYPE" size={size} />;
  if (c.native === 'ETH') return <ChainLogo c={{ ...c, icon: chainIcon(1), name: 'ETH' }} size={size} />;
  return <ChainLogo c={c} size={size} />;
}

const chipCls =
  'shrink-0 flex items-center gap-2 rounded-full bg-white pl-1.5 pr-3 py-1.5 text-[#0B2A4A] shadow-sm hover:shadow whitespace-nowrap max-w-[12rem]';

/** "12.5" with 6 decimals -> "12500000" (no floating point) */
function toUnits(v: string, decimals: number): string | null {
  if (!/^\d*\.?\d*$/.test(v) || v === '' || v === '.') return null;
  const [i, f = ''] = v.split('.');
  const units = BigInt((i || '0') + f.padEnd(decimals, '0').slice(0, decimals));
  return units > BigInt(0) ? units.toString() : null;
}

const toHex = (v: string | number | undefined) =>
  v === undefined || v === null || v === '' ? undefined : `0x${BigInt(v).toString(16)}`;

type Quote = {
  steps: { id: string; kind: string; action?: string; items: { status: string; data: any; check?: { endpoint: string } }[] }[];
  details?: {
    currencyOut?: { amountFormatted?: string; amountUsd?: string };
    timeEstimate?: number;
  };
  fees?: Record<string, { amountUsd?: string } | undefined>;
};

export default function BridgeCard({ wallet }: { wallet: Wallet }) {
  const chains = useBridgeChains();
  const [chainId, setChainId] = useState<number>(DEFAULT_FROM);
  const [toId, setToId] = useState<number>(ELYSIUM_ID);
  const [picked, setAsset] = useState<Asset>('USDC');
  const [amount, setAmount] = useState('');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [qState, setQState] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [qError, setQError] = useState('');
  const [run, setRun] = useState<{ state: 'idle' | 'working' | 'done' | 'error'; msg: string; link?: string | null }>({
    state: 'idle',
    msg: '',
  });
  const qid = useRef(0);
  const [sheet, setSheet] = useState<'from' | 'to' | 'token' | null>(null);

  const chain: BridgeChain = chains.find((c) => c.id === chainId) ?? chains[0];
  const to: BridgeChain = chains.find((c) => c.id === toId) ?? chains.find((c) => c.id !== chain.id) ?? chains[0];
  const hasUsdc = !!chain.usdc && !!to.usdc;
  const asset: Asset = hasUsdc ? picked : 'NATIVE';
  const decimals = asset === 'USDC' ? chain.usdcDecimals : chain.nativeDecimals;
  const units = toUnits(amount, decimals);
  const inSymbol = asset === 'USDC' ? 'USDC' : chain.native;
  const outSymbol = asset === 'USDC' ? 'USDC' : to.native;
  const connected = wallet.step === 'verified' && !!wallet.address;
  const busy = wallet.step === 'connecting' || wallet.step === 'signing';
  // Relay needs an address to quote; before connecting, quote for a placeholder
  const quoteUser = wallet.address ?? '0x000000000000000000000000000000000000dEaD';

  // Live quote (debounced)
  useEffect(() => {
    setQuote(null);
    if (!units) {
      setQState('idle');
      return;
    }
    const id = ++qid.current;
    setQState('loading');
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`${RELAY}/quote`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            user: quoteUser,
            recipient: quoteUser,
            originChainId: chain.id,
            destinationChainId: to.id,
            originCurrency: asset === 'USDC' && chain.usdc ? chain.usdc : NATIVE,
            destinationCurrency: asset === 'USDC' && to.usdc ? to.usdc : NATIVE,
            amount: units,
            tradeType: 'EXACT_INPUT',
          }),
        });
        const j = await r.json();
        if (id !== qid.current) return;
        if (!r.ok) throw new Error(j?.message ?? 'No route');
        setQuote(j);
        setQState('ok');
      } catch (e: any) {
        if (id !== qid.current) return;
        setQError(e?.message ?? 'No route');
        setQState('error');
      }
    }, 450);
    return () => clearTimeout(t);
  }, [units, chain.id, to.id, asset, quoteUser, chain.usdc, to.usdc]);

  async function execute() {
    const eth = getProvider();
    if (!eth || !quote || !wallet.address) return;
    try {
      setRun({ state: 'working', msg: `Switching wallet to ${chain.name}…` });
      try {
        await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: toHex(chain.id) }] });
      } catch (e: any) {
        // wallet doesn't know this chain yet: add it from Relay's chain data
        if (e?.code !== 4902 || !chain.rpc) throw e;
        await eth.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: toHex(chain.id),
              chainName: chain.name,
              nativeCurrency: { name: chain.native, symbol: chain.native, decimals: chain.nativeDecimals },
              rpcUrls: [chain.rpc],
              ...(chain.explorer ? { blockExplorerUrls: [chain.explorer] } : {}),
            },
          ],
        });
      }

      let lastHash: string | undefined;
      for (const step of quote.steps) {
        for (const item of step.items) {
          if (item.status === 'complete') continue;
          if (step.kind !== 'transaction') {
            throw new Error('This route is not supported here yet. Try another amount or chain.');
          }
          const d = item.data;
          setRun({ state: 'working', msg: step.id === 'approve' ? 'Approve in wallet…' : 'Confirm in wallet…' });
          lastHash = (await eth.request({
            method: 'eth_sendTransaction',
            params: [
              {
                from: d.from ?? wallet.address,
                to: d.to,
                data: d.data,
                value: toHex(d.value) ?? '0x0',
                ...(d.gas ? { gas: toHex(d.gas) } : {}),
                ...(d.maxFeePerGas ? { maxFeePerGas: toHex(d.maxFeePerGas) } : {}),
                ...(d.maxPriorityFeePerGas ? { maxPriorityFeePerGas: toHex(d.maxPriorityFeePerGas) } : {}),
              },
            ],
          })) as string;

          if (item.check?.endpoint) {
            setRun({ state: 'working', msg: step.id === 'approve' ? 'Waiting for approval…' : `Bridging to ${to.name}…` });
            const started = Date.now();
            for (;;) {
              await new Promise((r) => setTimeout(r, 3000));
              const s = await fetch(`${RELAY}${item.check.endpoint}`)
                .then((r) => r.json())
                .catch(() => ({}));
              if (s.status === 'success') break;
              if (s.status === 'failure' || s.status === 'refund') throw new Error(`Relay reported ${s.status}.`);
              if (Date.now() - started > 10 * 60_000) throw new Error(`Still pending. Funds usually arrive soon — check your wallet on ${to.name}.`);
            }
          }
        }
      }
      setRun({
        state: 'done',
        msg: `${quote.details?.currencyOut?.amountFormatted ?? ''} ${outSymbol} arrived on ${to.name}.`,
        link: lastHash ? await explorerTx(chain.id, lastHash) : null,
      });
      setAmount('');
      if (to.id === ELYSIUM_ID)
        eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: ELYSIUM_CHAIN_ID }] }).catch(() => {});
    } catch (e: any) {
      setRun({ state: 'error', msg: e?.code === 4001 ? 'Request rejected in wallet.' : e?.message ?? 'Bridge failed.' });
    }
  }

  let cta: { label: string; disabled: boolean; onClick?: () => void };
  if (!connected) cta = { label: busy ? 'Verify in wallet…' : 'Connect Wallet', disabled: busy, onClick: wallet.connect };
  else if (!units) cta = { label: 'Enter an amount', disabled: true };
  else if (run.state === 'working') cta = { label: run.msg, disabled: true };
  else if (qState === 'loading') cta = { label: 'Getting quote…', disabled: true };
  else if (qState === 'error' || !quote) cta = { label: 'No route for this amount', disabled: true };
  else cta = { label: `Bridge ${inSymbol} to ${to.name}`, disabled: false, onClick: execute };

  const out = quote?.details?.currencyOut;
  const feeUsd = ['relayer', 'gas'].reduce((a, k) => a + Number(quote?.fees?.[k]?.amountUsd ?? 0), 0);

  return (
    <div className="rounded-[2rem] bg-white p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      <div className="px-4 pt-3 pb-4">
        <h1 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">Bridge</h1>
      </div>

      <div className="rounded-[1.5rem] bg-[#EEF5FB] p-5">
        <div className="flex items-center justify-between gap-3 text-sm text-[#4A6585]">
          <span>From</span>
          <button type="button" onClick={() => setSheet('from')} className={chipCls} aria-label="Source chain">
            <ChainLogo c={chain} />
            <span className="truncate">{chain.name}</span>
            <ChevronDown className="w-4 h-4 text-[#4A6585] shrink-0" />
          </button>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <input
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              const v = e.target.value.replace(',', '.');
              if (/^\d*\.?\d*$/.test(v)) setAmount(v);
            }}
            aria-label={`Amount of ${inSymbol}`}
            className="w-full min-w-0 bg-transparent text-3xl md:text-4xl text-[#0B2A4A] outline-none placeholder:text-[#4A6585]/40"
          />
          <button type="button" onClick={() => setSheet('token')} className={chipCls} aria-label="Token">
            {asset === 'USDC' ? <TokenIcon symbol="USDC" /> : <NativeIcon c={chain} />}
            <span className="truncate">{inSymbol}</span>
            <ChevronDown className="w-4 h-4 text-[#4A6585] shrink-0" />
          </button>
        </div>
      </div>

      <div className="relative h-2">
        <button
          type="button"
          aria-label="Flip chains"
          onClick={() => {
            setChainId(to.id);
            setToId(chain.id);
          }}
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-10 h-10 rounded-xl bg-white border-4 border-white shadow-sm text-[#0B2A4A] hover:rotate-180 transition-transform"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      </div>

      <div className="rounded-[1.5rem] bg-[#EEF5FB] p-5">
        <div className="flex items-center justify-between text-sm text-[#4A6585]">
          <span>To</span>
          <button type="button" onClick={() => setSheet('to')} className={chipCls} aria-label="Destination chain">
            <ChainLogo c={to} />
            <span className="truncate">{to.name}</span>
            <ChevronDown className="w-4 h-4 text-[#4A6585] shrink-0" />
          </button>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className={`text-3xl md:text-4xl truncate ${out?.amountFormatted ? 'text-[#0B2A4A]' : 'text-[#4A6585]/40'}`}>
            {qState === 'loading' ? (
              <Loader2 className="w-7 h-7 animate-spin text-[#4A6585]" />
            ) : out?.amountFormatted ? (
              Number(out.amountFormatted).toLocaleString('en-US', { maximumFractionDigits: 6 })
            ) : (
              '0.00'
            )}
          </span>
          <span className="shrink-0 flex items-center gap-2 rounded-full bg-white pl-1.5 pr-3 py-1.5 text-[#0B2A4A] shadow-sm">
            {outSymbol === 'USDC' ? <TokenIcon symbol="USDC" /> : <NativeIcon c={to} />}
            {outSymbol}
          </span>
        </div>
      </div>

      <dl className="px-4 py-4 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-[#4A6585]">Route</dt>
          <dd className="text-[#0B2A4A] text-right">{chain.name} → {to.name}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Fees</dt>
          <dd className="text-[#0B2A4A]">{quote ? `≈ $${feeUsd.toFixed(2)}` : '—'}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[#4A6585]">Est. time</dt>
          <dd className="text-[#0B2A4A]">
            {typeof quote?.details?.timeEstimate === 'number' ? `~${Math.max(1, Math.round(quote.details.timeEstimate))}s` : '—'}
          </dd>
        </div>
        {qState === 'error' && <p className="pt-1 text-rose-600">{qError}</p>}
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


      {sheet === 'from' && (
        <PickerSheet
          title="From network"
          items={chains.map((c) => ({ key: String(c.id), label: c.name, sub: c.native, icon: <ChainLogo c={c} size="w-9 h-9" /> }))}
          onPick={(k) => {
            const id = Number(k);
            if (id === to.id) setToId(chain.id); // picking the destination as source flips them
            setChainId(id);
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'to' && (
        <PickerSheet
          title="To network"
          items={chains.map((c) => ({ key: String(c.id), label: c.name, sub: c.native, icon: <ChainLogo c={c} size="w-9 h-9" /> }))}
          onPick={(k) => {
            const id = Number(k);
            if (id === chain.id) setChainId(to.id); // flip
            setToId(id);
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'token' && (
        <PickerSheet
          title="Select a token"
          search={false}
          items={[
            ...(hasUsdc ? [{ key: 'USDC', label: 'USDC', sub: `USD Coin on ${chain.name}`, icon: <TokenIcon symbol="USDC" size="w-9 h-9" /> }] : []),
            { key: 'NATIVE', label: chain.native, sub: `Native gas on ${chain.name}`, icon: <NativeIcon c={chain} size="w-9 h-9" /> },
          ]}
          onPick={(k) => setAsset(k as Asset)}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  );
}
