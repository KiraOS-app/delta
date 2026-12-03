# RIVER — DeFi Landing Page

React + Vite + Tailwind CSS v4 + Motion (`motion/react`) + Lucide React.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Structure

```
src/
  index.css               Tailwind import, Helvetica @font-face, theme var
  App.tsx                 <main> wrapper
  components/
    Hero.tsx              Full-screen video hero + staggered intro
    Navbar.tsx            RIVER logo (mobile) / centered links + Open App (→ /app)
    HeroBadge.tsx         "Fluid Staking" glass pill
    BottomLeftCard.tsx    5.2K Active Yielders + Join Discord
    BottomRightCorner.tsx Cut-out corner with inverted-curve SVGs
    Metrics.tsx           4 stats, whileInView stagger
    Features.tsx          Bento grid (4 white cards, icon watermarks)
    CTA.tsx               Video CTA block
    Footer.tsx            Logo + 3 link columns
```
