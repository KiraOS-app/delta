const columns = [
  { title: 'Protocol', links: ['Swap USDC', 'Stake rUSD', 'Smart Vaults', 'Audits'] },
  { title: 'Developers', links: ['Documentation', 'SDK', 'GitHub', 'Bug Bounty'] },
  { title: 'Community', links: ['Discord', 'X / Twitter', 'Governance', 'Blog'] },
];

export default function Footer() {
  return (
    <footer className="w-full max-w-[1536px] mx-auto px-6 md:px-10 mt-6 md:mt-12">
      <div className="border-t border-[rgba(30,50,90,0.1)] py-12 md:py-16 flex flex-col md:flex-row justify-between gap-12">
        <div className="max-w-xs">
          <span className="text-2xl tracking-tight text-[#1E2A44]">RIVER</span>
          <p className="mt-4 text-sm leading-relaxed text-[#5E6470]">
            Stablecoin staking on Elysium — swap USDC to rUSD, stake it, and keep your
            capital flowing.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-10 md:gap-20">
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm text-[#1E2A44]">{col.title}</h4>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#"
                      className="text-sm text-[#5E6470]/70 transition-colors duration-300 hover:text-[#1E2A44]"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[rgba(30,50,90,0.06)] py-6 text-xs text-[#5E6470]/60">
        © {new Date().getFullYear()} RIVER. All rights reserved.
      </div>
    </footer>
  );
}
