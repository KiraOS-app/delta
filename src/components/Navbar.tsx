import { motion } from 'motion/react';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import Logo from './Logo';

const links = [
  { label: 'Ecosystem', href: '/ecosystem' },
  { label: 'Economics', href: '/economics', chevron: true },
  { label: 'Developers', href: '/sdk' },
  { label: 'Governance', href: '/governance' },
];

export default function Navbar() {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full flex items-center justify-between px-6 md:px-10 pt-6 md:pt-8"
    >
      {/* Logo (fixed width keeps desktop links centered) */}
      <a href="/" aria-label="NEREO home" className="md:w-[150px]">
        <Logo markClass="bg-[#8EE8F0]" textClass="text-white" />
      </a>

      {/* Desktop links */}
      <ul className="hidden md:flex items-center gap-10 text-[15px] text-white/85">
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              className="flex items-center gap-1 transition-colors duration-300 hover:text-white"
            >
              {l.label}
              {l.chevron && <ChevronRight className="w-4 h-4" />}
            </a>
          </li>
        ))}
      </ul>

      {/* Open App */}
      <a
        href="/app"
        className="group/btn flex items-center gap-3 rounded-full bg-[#8EE8F0] pl-5 pr-1.5 py-1.5 text-sm text-[#0B2A4A] transition-all duration-300 hover:bg-[#6FDCE8] hover:shadow-lg hover:shadow-[#8EE8F0]/40"
      >
        Open App
        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0B2A4A]/10 transition-transform duration-300 group-hover/btn:rotate-45">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </a>
    </motion.nav>
  );
}
