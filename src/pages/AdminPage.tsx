import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import SimplePage, { Card } from './SimplePage';
import WalletPicker from '../app/WalletPicker';
import { getProvider, shortAddr, useWallet } from '../app/useWallet';
import { waitForTx, fromUnits } from '../app/montra';
import { NUSD_ADDRESS, acceptOwnershipData, nusdStats, ownerOf } from '../app/nusd';
import { NUSD_MINTER, TERM_STAKE, VAULTS } from '../app/config';
import TermStakeAdmin from './TermStakeAdmin';
import VaultAdmin from './VaultAdmin';
import { explorerTx } from '../app/relayChains';

/** /admin — owner tools for the nUSD contracts (read-only for everyone else). */
const CONTRACTS = [
  { name: 'nUSD token', address: NUSD_ADDRESS },
  { name: 'NUSDMinter', address: NUSD_MINTER },
  ...(TERM_STAKE ? [{ name: 'Fixed-rate staking', address: TERM_STAKE }] : []),
  ...VAULTS.filter((v) => v.address).map((v) => ({ name: `${v.name} (old)`, address: v.address })),
];

type Own = { owner: string; pending: string };

export default function AdminPage() {
  const wallet = useWallet();
  const [own, setOwn] = useState<Record<string, Own>>({});
  const [stats, setStats] = useState<Awaited<ReturnType<typeof nusdStats>> | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; link?: string | null } | null>(null);
  const [links, setLinks] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const entries = await Promise.all(CONTRACTS.map(async (c) => [c.address, await ownerOf(c.address)] as const));
    setOwn(Object.fromEntries(entries));
    setStats(await nusdStats());
  }, []);

  useEffect(() => {
    load().catch(() => setMsg({ ok: false, text: 'Could not read the contracts from Elysium.' }));
    // explorer address links (from Relay's chain list)
    Promise.all(
      CONTRACTS.map(async (c) => [c.address, ((await explorerTx(99901, '0x')) ?? '').replace(/\/tx\/0x$/, `/address/${c.address}`)] as const),
    ).then((l) => setLinks(Object.fromEntries(l.filter(([, v]) => v))));
  }, [load]);

  const me = wallet.address?.toLowerCase() ?? null;

  async function accept(address: string) {
    const eth = getProvider();
    if (!eth || !wallet.address) return;
    setBusy(address);
    setMsg(null);
    try {
      const hash = (await eth.request({
        method: 'eth_sendTransaction',
        params: [{ from: wallet.address, to: address, data: acceptOwnershipData }],
      })) as string;
      await waitForTx(hash);
      setMsg({ ok: true, text: 'Ownership accepted.', link: await explorerTx(99901, hash) });
      load().catch(() => {}); // a busy public RPC must not hide the success message
    } catch (e: any) {
      setMsg({ ok: false, text: e?.code === 4001 ? 'Request rejected in wallet.' : e?.message ?? 'Transaction failed.' });
    } finally {
      setBusy(null);
    }
  }

  return (
    <SimplePage label="Admin" title="nUSD contracts" intro="Ownership and status of the nUSD contracts and vaults on Elysium. Actions need the owner wallet.">
      <Card>
        {wallet.step === 'verified' && wallet.address ? (
          <p className="text-sm text-[#4A6585]">
            Connected as <span className="text-[#0B2A4A]">{shortAddr(wallet.address)}</span>
            {wallet.wrongChain && (
              <button type="button" onClick={wallet.switchToElysium} className="ml-3 underline text-[#0B2A4A]">
                Switch to Elysium
              </button>
            )}
          </p>
        ) : (
          <button type="button" onClick={wallet.connect} className="rounded-full bg-[#8EE8F0] px-5 py-2.5 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8]">
            Connect owner wallet
          </button>
        )}

        <ul className="mt-6 space-y-3">
          {CONTRACTS.map((c) => {
            const o = own[c.address.toLowerCase()] ?? own[c.address];
            const isPending = !!me && o?.pending === me;
            const isOwner = !!me && o?.owner === me;
            const hasPending = o && !/^0x0{40}$/.test(o.pending);
            return (
              <li key={c.address} className="rounded-2xl bg-[#EEF5FB] px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[#0B2A4A]">{c.name}</p>
                  {links[c.address] ? (
                    <a href={links[c.address]} target="_blank" rel="noopener noreferrer" className="text-xs underline text-[#4A6585] break-all">
                      {c.address}
                    </a>
                  ) : (
                    <span className="text-xs text-[#4A6585] break-all">{c.address}</span>
                  )}
                </div>
                <dl className="mt-3 space-y-1 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#4A6585]">Owner</dt>
                    <dd className="text-[#0B2A4A]">{o ? shortAddr(o.owner) : '…'}{isOwner ? ' (you)' : ''}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#4A6585]">Pending owner</dt>
                    <dd className="text-[#0B2A4A]">{o ? (hasPending ? shortAddr(o.pending) : 'none') : '…'}{isPending ? ' (you)' : ''}</dd>
                  </div>
                </dl>
                {isPending && (
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => accept(c.address)}
                    className="mt-4 w-full rounded-full bg-[#8EE8F0] py-3 text-[#0B2A4A] hover:bg-[#6FDCE8] disabled:opacity-60"
                  >
                    {busy === c.address ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> Accepting…
                      </span>
                    ) : (
                      'Accept ownership'
                    )}
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        {msg && (
          <p className={`mt-4 flex flex-wrap items-center gap-2 text-sm ${msg.ok ? 'text-emerald-700' : 'text-rose-600'}`}>
            {msg.ok && <CheckCircle2 className="w-4 h-4" />} {msg.text}
            {msg.link && (
              <a href={msg.link} target="_blank" rel="noopener noreferrer" className="underline text-[#0B2A4A]">
                View transaction
              </a>
            )}
          </p>
        )}
      </Card>

      <Card>
        <h2 className="text-xl text-[#0B2A4A]">Status</h2>
        <dl className="mt-4 grid grid-cols-2 gap-2">
          {[
            ['nUSD supply', stats ? fromUnits(stats.supply, 18, 2) : '…'],
            ['USDC reserves', stats ? fromUnits(stats.reserves, 6, 2) : '…'],
            ['Supply cap', stats ? (stats.cap === BigInt(0) ? 'None' : fromUnits(stats.cap, 18, 0)) : '…'],
            ['Minting', stats ? (stats.paused ? 'Paused' : 'Open') : '…'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-[#EEF5FB] px-4 py-3">
              <dt className="text-xs text-[#4A6585]">{k}</dt>
              <dd className="mt-1 text-[#0B2A4A]">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <TermStakeAdmin wallet={wallet} isOwner={!!me && own[TERM_STAKE]?.owner === me} />
      <VaultAdmin
        wallet={wallet}
        owners={Object.fromEntries(Object.entries(own).map(([k, o]) => [k.toLowerCase(), o.owner]))}
      />
      <WalletPicker wallet={wallet} />
    </SimplePage>
  );
}
