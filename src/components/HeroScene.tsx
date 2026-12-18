import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { buildWaUrl } from '../data/darganData';
import { HeroShowcaseCanvas } from '../three/HeroShowcaseCanvas';

export function HeroScene() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef(0);
  const [curtainProgress, setCurtainProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      scrollProgressRef.current = raw;
      setCurtainProgress(raw);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const demoUrl = buildWaUrl(
    'Bonjour DARGAN, je veux voir ma démo gratuite avec les vraies photos de mon restaurant.',
  );

  // Smooth curve rising at the end of hero scroll (inspired by the video's curved cream curtain)
  const curveShift = Math.max(0, (curtainProgress - 0.52) / 0.48);
  const textFade = 1 - Math.min(1, curtainProgress * 1.35);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative h-[165vh] bg-[#0B1F1D] text-[#F4EFE6]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Background radial emerald depth */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(65% 65% at 72% 46%, rgba(185, 151, 91, 0.14) 0%, rgba(11, 31, 29, 0) 70%)',
          }}
          aria-hidden="true"
        />

        {/* 3D Hero Stage */}
        <div className="absolute inset-0 z-10">
          <HeroShowcaseCanvas scrollProgressRef={scrollProgressRef} />
        </div>

        {/* Editorial Hero Copy */}
        <div
          className="relative z-20 mx-auto flex h-full max-w-[1320px] flex-col justify-end pb-14 pt-24 px-6 md:justify-center md:pb-0 md:px-10 pointer-events-none"
          style={{
            opacity: textFade,
            transform: `translateY(${-curtainProgress * 36}px)`,
          }}
        >
          <div className="max-w-[560px] pointer-events-auto">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B9975B] mb-4">
              Pointe-Noire · Commerces &amp; Restaurants
            </p>

            <h1
              className="font-display font-extrabold tracking-tight text-[#F4EFE6] leading-[1.02]"
              style={{
                fontSize: 'clamp(2.35rem, 4.4vw, 4.15rem)',
                textWrap: 'balance',
              }}
            >
              Tes clients commandent. Ton resto encaisse.
            </h1>

            <p className="mt-5 max-w-[490px] text-base md:text-lg leading-relaxed text-[#F4EFE6]/80">
              Fini les appels manqués au coup de feu, les plats refaits par malentendu et les menus
              envoyés 40 fois par jour en DM. Un site rapide et un QR Code qui font revenir tes clients.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-signal inline-flex items-center gap-2 rounded-full px-7 py-4 text-base font-bold whitespace-nowrap shrink-0"
              >
                <span>Voir ma démo gratuite</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#fuites"
                className="text-sm font-semibold text-[#F4EFE6]/85 underline underline-offset-4 decoration-[#B9975B]/70 hover:text-[#F4EFE6] transition-colors whitespace-nowrap"
              >
                Voir les 3 fuites d&apos;argent
              </a>
            </div>
          </div>
        </div>

        {/* Rising curved Satin Ivory curtain mirroring the video transition */}
        <div
          className="pointer-events-none absolute bottom-0 left-0 right-0 z-30 will-change-transform"
          style={{
            transform: `translateY(${(1 - curveShift) * 102}%)`,
          }}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1440 110"
            className="block w-full h-[54px] md:h-[96px] fill-[#F4EFE6]"
            preserveAspectRatio="none"
          >
            <path d="M0,110 L0,45 Q720,-40 1440,45 L1440,110 Z" />
          </svg>
        </div>
      </div>
    </section>
  );
}
