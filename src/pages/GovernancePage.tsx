import SimplePage, { Card, FollowX, Status } from './SimplePage';

const steps = [
  ['Discuss', 'Ideas are shared and refined in public before anything goes to a vote.'],
  ['Propose', 'A formal proposal lays out the change, its reasoning and its risks.'],
  ['Vote', '$NEREO holders vote on the proposal during a fixed voting window.'],
  ['Execute', 'Approved changes are applied on-chain after a safety delay.'],
];

export default function GovernancePage() {
  return (
    <SimplePage
      label="Governance"
      title="NEREO Governance"
      intro="$NEREO holders will steer the protocol: rates, vaults, supported assets and how protocol revenue is used."
    >
      <Card>
        <Status>Not live yet</Status>
        <p className="mt-4 text-[#4A6585] leading-relaxed">
          Governance opens after the protocol launches. Until then, parameters are set by the core team and published in
          the Docs.
        </p>
      </Card>

      <Card>
        <h2 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">How it will work</h2>
        <ol className="mt-5 grid gap-2 sm:grid-cols-2">
          {steps.map(([k, v], i) => (
            <li key={k} className="rounded-2xl bg-[#EEF5FB] px-4 py-4">
              <p className="text-[#0B2A4A]">
                <span className="text-[#4A6585]">{i + 1}.</span> {k}
              </p>
              <p className="mt-1 text-sm text-[#4A6585] leading-relaxed">{v}</p>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-sm text-[#4A6585]">The final process, quorum and timelines will be announced before governance goes live.</p>
      </Card>

      <Card>
        <h2 className="text-2xl tracking-[-0.02em] text-[#0B2A4A]">What $NEREO holders will decide</h2>
        <ul className="mt-4 space-y-2 list-disc pl-5 text-[#4A6585] leading-relaxed">
          <li>nUSD staking and vault rates</li>
          <li>New Smart Vaults and their limits</li>
          <li>Assets supported for swap into nUSD</li>
          <li>Use of protocol fees</li>
        </ul>
        <div className="mt-6">
          <FollowX />
        </div>
      </Card>
    </SimplePage>
  );
}
