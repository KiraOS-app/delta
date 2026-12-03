import Hero from './components/Hero';
import Metrics from './components/Metrics';
import Features from './components/Features';
import CTA from './components/CTA';
import Footer from './components/Footer';

export default function App() {
  return (
    <main className="min-h-screen bg-[#EEF5FB]">
      <Hero />
      <Metrics />
      <Features />
      <CTA />
      <Footer />
    </main>
  );
}
