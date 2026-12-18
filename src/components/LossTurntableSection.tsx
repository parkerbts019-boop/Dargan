import { useEffect, useState } from 'react';
import { Check, MessageSquare, PhoneMissed, UtensilsCrossed, Play, Pause } from 'lucide-react';
import { PAIN_POINTS, buildWaUrl } from '../data/darganData';
import { TurntableCanvas } from '../three/TurntableCanvas';

export function LossTurntableSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);
  const [missedCounter, setMissedCounter] = useState(3);

  useEffect(() => {
    if (!autoCycle) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PAIN_POINTS.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [autoCycle]);

  // Subtle live missed-call counter animation for Scenario 1
  useEffect(() => {
    const tick = window.setInterval(() => {
      setMissedCounter((prev) => (prev >= 6 ? 2 : prev + 1));
    }, 2400);
    return () => clearInterval(tick);
  }, []);

  const current = PAIN_POINTS[activeIndex];

  const renderScenarioIcon = (id: string) => {
    if (id === 'missed-call') {
      return <PhoneMissed className="h-5 w-5 text-[#FF5226] animate-ring-shake" aria-hidden="true" />;
    }
    if (id === 'remade-dish') {
      return <UtensilsCrossed className="h-5 w-5 text-[#FF5226]" aria-hidden="true" />;
    }
    return <MessageSquare className="h-5 w-5 text-[#FF5226]" aria-hidden="true" />;
  };

  return (
    <section id="fuites" className="relative bg-[#F4EFE6] text-[#0B1F1D] pt-12 pb-24 md:pt-20 md:pb-32">
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        {/* Header Row */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-[#0B1F1D]/10 pb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#536965] mb-3">
              01 · Ce qui te fait perdre de l&apos;argent chaque soir
            </p>
            <h2
              className="font-display font-bold tracking-tight text-[#0B1F1D] leading-[1.04]"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3.35rem)', textWrap: 'balance' }}
            >
              Trois erreurs invisibles. Trois solutions qui encaissent.
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setAutoCycle((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full border border-[#0B1F1D]/20 bg-[#EAE2D3] px-4 py-2 text-xs font-semibold text-[#0B1F1D] hover:bg-[#0B1F1D] hover:text-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap"
            >
              {autoCycle ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Rotation auto</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Relancer la rotation</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Video-inspired Interactive Selector Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Erreurs fréquentes des restaurants">
          {PAIN_POINTS.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveIndex(idx);
                  setAutoCycle(false);
                }}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#0B1F1D] text-[#F4EFE6] shadow-sm'
                    : 'bg-[#EAE2D3] text-[#0B1F1D]/75 hover:text-[#0B1F1D] hover:bg-[#E2D8C5]'
                }`}
              >
                {item.indexLabel}. {item.shortTitle}
              </button>
            );
          })}
        </div>

        {/* 2-Column Balanced Split: 3D Turntable + Live Error-to-Solution Choreography */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: 3D Rotating Hospitality Turntable */}
          <div className="lg:col-span-6 relative min-h-[380px] lg:min-h-[500px] rounded-3xl bg-[#EAE2D3] border border-[#0B1F1D]/10 overflow-hidden">
            <TurntableCanvas activeIndex={activeIndex} />
            <div className="pointer-events-none absolute bottom-5 left-6 right-6 flex items-center justify-between text-xs font-medium text-[#0B1F1D]/70">
              <span>Plateau interactif · {current.solutionBadge}</span>
              <span className="font-mono-num font-semibold text-[#0B1F1D]">{current.lossMetric}</span>
            </div>
          </div>

          {/* Right: Animated Before / After Transformation Card */}
          <div
            key={current.id}
            className="lg:col-span-6 flex flex-col justify-between rounded-3xl bg-[#0B1F1D] text-[#F4EFE6] p-7 md:p-10 animate-ticket-in"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B9975B]">
                  Scénario {current.indexLabel} · {current.shortTitle}
                </span>
                <span className="font-mono-num text-sm font-bold text-[#FF5226]">
                  {current.lossMetric}
                </span>
              </div>

              <h3
                className="mt-4 font-display text-2xl md:text-3xl font-bold leading-tight text-[#F4EFE6]"
                style={{ textWrap: 'balance' }}
              >
                {current.headline}
              </h3>

              {/* Before: The Money Leak */}
              <div className="mt-7 rounded-2xl bg-[#122E2B] border border-[#F4EFE6]/10 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {renderScenarioIcon(current.id)}
                    <span className="text-sm font-bold text-[#F4EFE6]">
                      Sans DARGAN : {current.beforeTitle}
                    </span>
                  </div>
                  {current.id === 'missed-call' && (
                    <span className="font-mono-num text-xs font-semibold text-[#FF5226]">
                      {missedCounter} manqués
                    </span>
                  )}
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#F4EFE6]/75">
                  {current.beforeDetail}
                </p>
                <p className="mt-3 text-xs font-semibold text-[#FF5226]">
                  Impact : {current.beforeImpact}
                </p>
              </div>

              {/* After: Automated DARGAN Solution */}
              <div className="mt-4 rounded-2xl bg-[#F4EFE6] text-[#0B1F1D] p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0B1F1D] text-[#F4EFE6]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-bold">
                    Avec DARGAN : {current.afterTitle}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#0B1F1D]/80">
                  {current.afterDetail}
                </p>
                <p className="mt-3 text-xs font-bold text-[#0B1F1D]">
                  Résultat : {current.afterImpact}
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#F4EFE6]/10 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-[#F4EFE6]/65">
                Démo prête avec tes vrais plats avant paiement
              </span>
              <a
                href={buildWaUrl(current.waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-signal rounded-full px-6 py-3 text-sm font-bold whitespace-nowrap shrink-0"
              >
                Corriger cette erreur
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
