import type { ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Logo from '../components/Logo';
import Footer from '../components/Footer';

/** Shared shell for /sdk, /governance, /blog: same header as Docs, site footer. */
export default function SimplePage({
  label,
  title,
  intro,
  children,
}: {
  label: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#EEF5FB]">
      <header className="sticky top-0 z-30 px-3 md:px-5 pt-3 md:pt-5">
        <nav className="mx-auto max-w-[1240px] flex items-center justify-between rounded-full bg-white/80 backdrop-blur-xl border border-[rgba(11,42,74,0.06)] pl-5 pr-2 py-2 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <a href="/" className="flex items-center gap-2" aria-label="Back to home">
            <ArrowLeft className="w-4 h-4 text-[#4A6585]" />
            <Logo markClass="bg-[#8EE8F0]" size="w-6 h-6" />
            <span className="hidden sm:inline text-sm text-[#4A6585]">{label}</span>
          </a>
          <a
            href="/app"
            className="flex items-center gap-2 rounded-full bg-[#8EE8F0] pl-4 pr-1.5 py-1.5 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] transition-colors"
          >
            Open App
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0B2A4A]/10">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </a>
        </nav>
      </header>

      <div className="mx-auto max-w-[880px] px-3 md:px-5 py-10 md:py-16">
        <div className="px-2">
          <p className="text-sm text-[#4A6585]">{label}</p>
          <h1 className="mt-2 text-3xl sm:text-4xl md:text-5xl leading-tight tracking-[-0.03em] text-[#0B2A4A]">{title}</h1>
          <p className="mt-3 max-w-2xl text-[#4A6585] leading-relaxed">{intro}</p>
        </div>
        <div className="mt-8 space-y-4">{children}</div>
      </div>

      <Footer />
    </main>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[1.5rem] md:rounded-[2rem] bg-white p-5 sm:p-6 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ${className}`}>
      {children}
    </section>
  );
}

export function Status({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-[#8EE8F0]/40 px-3 py-1 text-xs text-[#0B2A4A]">
      <span className="w-1.5 h-1.5 rounded-full bg-[#0E6BC2]" />
      {children}
    </span>
  );
}

export const FollowX = () => (
  <a
    href="https://x.com/nereofi"
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 rounded-full border border-[rgba(11,42,74,0.2)] px-5 py-2.5 text-sm text-[#0B2A4A] hover:bg-[#8EE8F0] hover:border-[#8EE8F0] transition-colors"
  >
    Follow @nereofi <ArrowUpRight className="w-4 h-4" />
  </a>
);
