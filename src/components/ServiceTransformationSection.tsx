import { useState } from 'react';
import { BellRing, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { buildWaUrl } from '../data/darganData';
import { TransformationCanvas } from '../three/TransformationCanvas';
import { playServiceBellChime } from '../utils/soundChime';

export function ServiceTransformationSection() {
  const [isDarganActive, setIsDarganActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const handleToggle = () => {
    const next = !isDarganActive;
    setIsDarganActive(next);
    if (next && soundEnabled) {
      playServiceBellChime();
    }
  };

  const waUrl = buildWaUrl(
    'Bonjour DARGAN, je viens de tester l’expérience interactive sur votre site. Je veux transformer mon service restaurant dès maintenant.',
  );

  return (
    <section
      id="experience"
      className="relative bg-[#0B1F1D] text-[#F4EFE6] py-24 md:py-32 overflow-hidden"
    >
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#F4EFE6]/10 pb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B9975B] mb-3">
              Expérience interactive · 20h15 en plein coup de feu
            </p>
            <h2
              className="font-display font-extrabold tracking-tight text-[#F4EFE6] leading-[1.02]"
              style={{ fontSize: 'clamp(2.1rem, 4vw, 3.45rem)', textWrap: 'balance' }}
            >
              Clique sur la cloche pour vivre le déclic DARGAN
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-[#F4EFE6]/15 bg-[#122E2B] px-4 py-2 text-xs font-semibold text-[#F4EFE6]/85 hover:text-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap"
            aria-label={soundEnabled ? 'Couper le son de la cloche' : 'Activer le son de la cloche'}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#B9975B]" aria-hidden="true" />
                <span>Son cloche activé</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#8CA39E]" aria-hidden="true" />
                <span>Mode silencieux</span>
              </>
            )}
          </button>
        </div>

        {/* Interactive Stage + Live Metrics Split */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* 3D Interactive Cloche & Chaos-to-Order Stage */}
          <div className="lg:col-span-7 relative min-h-[400px] md:min-h-[490px] rounded-3xl bg-[#081715] border border-[#F4EFE6]/10 overflow-hidden">
            <TransformationCanvas
              isDarganActive={isDarganActive}
              onToggleMode={handleToggle}
            />

            <div className="pointer-events-none absolute top-5 left-6 right-6 flex items-center justify-between text-xs font-semibold">
              <span className={isDarganActive ? 'text-[#B9975B]' : 'text-[#FF5226]'}>
                {isDarganActive
                  ? 'Mode DARGAN activé · Service fluide'
                  : 'Mode Chaos · Coup de feu sans DARGAN'}
              </span>
              <span className="text-[#F4EFE6]/60 hidden sm:inline">
                Touchez la scène 3D pour basculer
              </span>
            </div>
          </div>

          {/* Control & Live Transformation Console */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-[#122E2B] border border-[#F4EFE6]/10 p-7 md:p-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B9975B]">
                {isDarganActive ? 'Après le déclic' : 'Situation actuelle'}
              </p>
              <h3 className="mt-2 font-display text-2xl md:text-3xl font-bold text-[#F4EFE6]">
                {isDarganActive
                  ? 'Tout s’aligne. Zéro client perdu.'
                  : 'Tension en salle, commandes qui fuient.'}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#F4EFE6]/75">
                {isDarganActive
                  ? 'La cloche s’ouvre sur un service maîtrisé : chaque client consulte la carte, coche ses options et paie sans bloquer le téléphone ou les réseaux.'
                  : 'Les notifications s’accumulent, la cuisine refait des plats mal compris et le téléphone sonne dans le vide pendant que tu sers les tables.'}
              </p>

              {/* Animated Metrics Transformation */}
              <div className="mt-7 space-y-3">
                <div className="flex items-center justify-between rounded-2xl bg-[#0B1F1D] border border-[#F4EFE6]/10 px-5 py-3.5 transition-colors">
                  <span className="text-sm text-[#F4EFE6]/80">Appels manqués ce soir</span>
                  <span
                    className={`font-mono-num text-xl font-bold transition-all duration-500 ${
                      isDarganActive ? 'text-[#B9975B]' : 'text-[#FF5226]'
                    }`}
                  >
                    {isDarganActive ? '0' : '4'}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-[#0B1F1D] border border-[#F4EFE6]/10 px-5 py-3.5 transition-colors">
                  <span className="text-sm text-[#F4EFE6]/80">Plats refaits par erreur</span>
                  <span
                    className={`font-mono-num text-xl font-bold transition-all duration-500 ${
                      isDarganActive ? 'text-[#B9975B]' : 'text-[#FF5226]'
                    }`}
                  >
                    {isDarganActive ? '0' : '3'}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-[#0B1F1D] border border-[#F4EFE6]/10 px-5 py-3.5 transition-colors">
                  <span className="text-sm text-[#F4EFE6]/80">Menus envoyés à la main en DM</span>
                  <span
                    className={`font-mono-num text-xl font-bold transition-all duration-500 ${
                      isDarganActive ? 'text-[#B9975B]' : 'text-[#FF5226]'
                    }`}
                  >
                    {isDarganActive ? '0' : '28'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleToggle}
                className={`inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-4 text-base font-bold transition-all cursor-pointer ${
                  isDarganActive
                    ? 'bg-[#F4EFE6] text-[#0B1F1D] hover:bg-[#EAE2D3]'
                    : 'btn-signal'
                }`}
              >
                {isDarganActive ? (
                  <>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Revoir le service chaotique</span>
                  </>
                ) : (
                  <>
                    <BellRing className="h-4 w-4" aria-hidden="true" />
                    <span>Activer le déclic DARGAN</span>
                  </>
                )}
              </button>

              {isDarganActive && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-signal inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold animate-ticket-in"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Installer ça dans mon restaurant</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
