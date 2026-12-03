import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import SimplePage, { Card, FollowX } from './SimplePage';

/** Posts live here. Newest first; `slug` becomes /blog/{slug}. */
const POSTS = [
  {
    slug: 'introducing-nereo',
    title: 'Introducing NEREO',
    date: '2026-12-03',
    summary: 'Stablecoin staking on Elysium: swap USDC into nUSD, stake it, and keep your capital moving.',
    body: [
      'NEREO is a stablecoin staking protocol built on Elysium, the Hyperliquid-native layer 2.',
      'The idea is simple. You bring USDC, swap it into nUSD — the NEREO dollar — and put it to work by staking it or depositing it into a Smart Vault. Stakes run for a fixed term at a fixed rate, so you know what you will earn before you confirm.',
      'The NEREO app already lets you browse Elysium tokens, trade them, and bridge funds in from other chains. nUSD and fixed-rate staking are now live on Elysium.',
      'NRO is the NEREO protocol token. It is not live yet; it will be stakeable and used to govern the protocol once governance opens.',
      'Follow @nereofi on X for launch news and contract addresses. Only trust addresses published in the NEREO Docs.',
    ],
  },
];

const fmt = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export default function BlogPage() {
  const slugFromPath = () => window.location.pathname.split('/')[2] ?? '';
  const [slug, setSlug] = useState(slugFromPath);

  useEffect(() => {
    const onPop = () => setSlug(slugFromPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const open = (s: string) => {
    setSlug(s);
    window.history.pushState(null, '', s ? `/blog/${s}` : '/blog');
    window.scrollTo({ top: 0 });
  };

  const post = POSTS.find((p) => p.slug === slug);

  if (post) {
    return (
      <SimplePage label="Blog" title={post.title} intro={fmt(post.date)}>
        <Card>
          <div className="space-y-4 text-[#4A6585] leading-relaxed">
            {post.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => open('')} className="inline-flex items-center gap-2 text-sm text-[#4A6585] hover:text-[#0B2A4A]">
              <ArrowLeft className="w-4 h-4" /> All posts
            </button>
            <FollowX />
          </div>
        </Card>
      </SimplePage>
    );
  }

  return (
    <SimplePage label="Blog" title="NEREO Blog" intro="Product updates, launches and notes from the NEREO team.">
      {POSTS.map((p) => (
        <a
          key={p.slug}
          href={`/blog/${p.slug}`}
          onClick={(e) => {
            e.preventDefault();
            open(p.slug);
          }}
          className="block"
        >
          <Card className="transition-shadow hover:shadow-[0_12px_40px_rgba(14,107,194,0.12)]">
            <p className="text-sm text-[#4A6585]">{fmt(p.date)}</p>
            <h2 className="mt-2 text-2xl tracking-[-0.02em] text-[#0B2A4A]">{p.title}</h2>
            <p className="mt-2 text-[#4A6585] leading-relaxed">{p.summary}</p>
            <p className="mt-4 text-sm text-[#0E6BC2]">Read post →</p>
          </Card>
        </a>
      ))}
    </SimplePage>
  );
}
