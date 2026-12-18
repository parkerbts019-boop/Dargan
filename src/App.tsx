import { useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroScene } from './components/HeroScene';
import { LossTurntableSection } from './components/LossTurntableSection';
import { ServiceTransformationSection } from './components/ServiceTransformationSection';
import { SystemConfigurator } from './components/SystemConfigurator';
import { LossCalculator } from './components/LossCalculator';
import { FinalCtaFooter } from './components/FinalCtaFooter';

export default function App() {
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--cursor-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--cursor-y', `${e.clientY}px`);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0B1F1D] text-[#F4EFE6] selection:bg-[#FF5226] selection:text-[#091715]">
      {/* Subtle warm brass ambient cursor spotlight */}
      <div
        className="pointer-events-none fixed inset-0 z-40"
        style={{
          background:
            'radial-gradient(460px circle at var(--cursor-x, 50%) var(--cursor-y, 35%), rgba(185, 151, 91, 0.08), transparent 72%)',
        }}
        aria-hidden="true"
      />
      <Navbar />
      <main>
        <HeroScene />
        <LossTurntableSection />
        <ServiceTransformationSection />
        <SystemConfigurator />
        <LossCalculator />
      </main>
      <FinalCtaFooter />
    </div>
  );
}
