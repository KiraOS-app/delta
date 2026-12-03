import Logo from './Logo';

const routes: Record<string, string> = {
  'X / Twitter': 'https://x.com/nereofi',
  GitHub: 'https://github.com/nereofi/nereo-contracts',
  'Swap USDC': '/app/swap',
  'Stake nUSD': '/app/stake',
  'Smart Vaults': '/app/vault',
  Documentation: '/docs',
  SDK: '/sdk',
  Governance: '/governance',
  Blog: '/blog',
  'Terms of Use': '/terms',
  Privacy: '/privacy',
  'Risk Disclosure': '/risk',
};

const columns = [
  { title: 'Protocol', links: ['Swap USDC', 'Stake nUSD', 'Smart Vaults'] },
  { title: 'Developers', links: ['Documentation', 'SDK', 'GitHub'] },
  { title: 'Community', links: ['X / Twitter', 'Governance', 'Blog'] },
  { title: 'Legal', links: ['Terms of Use', 'Privacy', 'Risk Disclosure'] },
];

export default function Footer() {
  return (
    <footer className="w-full max-w-[1536px] mx-auto px-6 md:px-10 mt-6 md:mt-12">
      <div className="border-t border-[rgba(11,42,74,0.1)] py-12 md:py-16 flex flex-col md:flex-row justify-between gap-12">
        <div className="max-w-xs">
          <Logo markClass="bg-[#8EE8F0]" size="w-8 h-8" />
          <p className="mt-4 text-sm leading-relaxed text-[#4A6585]">
            Stablecoin staking on Elysium — swap USDC to nUSD, stake it, and keep your
            capital flowing.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-10 md:gap-16">
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm text-[#0B2A4A]">{col.title}</h4>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l}>
                    <a
                      href={routes[l] ?? '#'}
                      {...(routes[l]?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="text-sm text-[#4A6585]/70 transition-colors duration-300 hover:text-[#0B2A4A]"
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

      <div className="border-t border-[rgba(11,42,74,0.06)] py-6 text-xs text-[#4A6585]/60">
        © {new Date().getFullYear()} NEREO. All rights reserved.
      </div>
    </footer>
  );
}
