import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import {
  COMMERCE_TYPES,
  OFFER_PACKAGES,
  PRIORITY_GOALS,
  WA_DISPLAY,
  buildWaUrl,
} from '../data/darganData';
import { CarouselCanvas } from '../three/CarouselCanvas';

export function SystemConfigurator() {
  const [offerIdx, setOfferIdx] = useState(2);
  const [commerce, setCommerce] = useState<string>(COMMERCE_TYPES[0]);
  const [goal, setGoal] = useState<string>(PRIORITY_GOALS[0]);
  const [customNote, setCustomNote] = useState('');

  const currentOffer = OFFER_PACKAGES[offerIdx];

  const handlePrev = () => {
    setOfferIdx((prev) => (prev - 1 + OFFER_PACKAGES.length) % OFFER_PACKAGES.length);
  };

  const handleNext = () => {
    setOfferIdx((prev) => (prev + 1) % OFFER_PACKAGES.length);
  };

  const noteSuffix = customNote.trim() ? ` Précision : ${customNote.trim()}` : '';
  const customWaUrl = buildWaUrl(
    `Bonjour DARGAN, je gère un ${commerce}. Priorité : ${goal}. Solution souhaitée : "${currentOffer.name}".${noteSuffix}`,
  );

  return (
    <section
      id="configurateur"
      className="relative bg-[#EAE2D3] text-[#0B1F1D] py-24 md:py-32 border-t border-[#0B1F1D]/10"
    >
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        {/* Video Scene 3 Style Header */}
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#536965] mb-3">
            02 · Sur-mesure pour ton établissement
          </p>
          <h2
            className="font-display font-extrabold tracking-tight text-[#0B1F1D] leading-[1.02]"
            style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.6rem)', textWrap: 'balance' }}
          >
            Compose ta solution DARGAN
          </h2>
          <p className="mt-3 text-base text-[#0B1F1D]/75">
            Fais défiler les solutions, précise ton besoin et envoie ta demande directement sur WhatsApp.
          </p>
        </div>

        {/* 3D Horizontal Carousel with Left / Right Arrows */}
        <div className="relative mt-10">
          <div className="h-[340px] md:h-[400px] w-full">
            <CarouselCanvas activeOfferIndex={offerIdx} selectedCommerce={commerce} />
          </div>

          <button
            type="button"
            onClick={handlePrev}
            aria-label="Solution précédente"
            className="absolute left-0 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border border-[#0B1F1D]/20 bg-[#F4EFE6] text-[#0B1F1D] hover:bg-[#0B1F1D] hover:text-[#F4EFE6] transition-colors cursor-pointer shadow-sm"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Solution suivante"
            className="absolute right-0 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border border-[#0B1F1D]/20 bg-[#F4EFE6] text-[#0B1F1D] hover:bg-[#0B1F1D] hover:text-[#F4EFE6] transition-colors cursor-pointer shadow-sm"
          >
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Interactive Selector Panel */}
        <div className="mt-6 rounded-3xl bg-[#F4EFE6] border border-[#0B1F1D]/12 p-6 md:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Offer Details */}
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3 text-xs font-semibold text-[#536965]">
                <span className="font-mono-num">Solution {currentOffer.number} / 03</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#0B1F1D]">{currentOffer.highlightNote}</span>
              </div>

              <h3 className="mt-2 font-display text-2xl md:text-3xl font-bold text-[#0B1F1D]">
                {currentOffer.name}
              </h3>
              <p className="mt-2 text-sm md:text-base text-[#0B1F1D]/75">{currentOffer.subtitle}</p>

              <ul className="mt-6 space-y-2.5">
                {currentOffer.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-[#0B1F1D]/85">
                    <Check className="h-4 w-4 text-[#FF5226] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Interactive Profile Selectors + Custom WhatsApp Brief */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-5 lg:border-l lg:border-[#0B1F1D]/10 lg:pl-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#536965] mb-2.5">
                  1. Choisis ta solution
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {OFFER_PACKAGES.map((pkg, idx) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setOfferIdx(idx)}
                      className={`rounded-xl px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer truncate ${
                        idx === offerIdx
                          ? 'bg-[#0B1F1D] text-[#F4EFE6]'
                          : 'bg-[#EAE2D3] text-[#0B1F1D]/80 hover:bg-[#E0D5C1]'
                      }`}
                    >
                      {pkg.id === 'site' ? 'Site Web' : pkg.id === 'qr' ? 'QR Code' : 'Pack Complet'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#536965] mb-2.5">
                  2. Ton profil d&apos;établissement
                </p>
                <div className="flex flex-wrap gap-2">
                  {COMMERCE_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setCommerce(type)}
                      className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        commerce === type
                          ? 'bg-[#0B1F1D] text-[#F4EFE6]'
                          : 'bg-[#EAE2D3] text-[#0B1F1D]/80 hover:bg-[#E0D5C1]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#536965] mb-2.5">
                  3. Priorité numéro 1
                </p>
                <div className="flex flex-wrap gap-2">
                  {PRIORITY_GOALS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGoal(g)}
                      className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        goal === g
                          ? 'bg-[#0B1F1D] text-[#F4EFE6]'
                          : 'bg-[#EAE2D3] text-[#0B1F1D]/80 hover:bg-[#E0D5C1]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#536965] mb-2">
                  4. Dis-nous ce que tu veux exactement (optionnel)
                </label>
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Ex : 12 tables, menu grillades, commande livraison..."
                  className="w-full rounded-xl border border-[#0B1F1D]/20 bg-[#EAE2D3]/60 px-4 py-2.5 text-sm text-[#0B1F1D] placeholder:text-[#0B1F1D]/45 focus:border-[#0B1F1D] focus:outline-none"
                />
              </div>

              {/* Direct WhatsApp Brief CTA (No static price!) */}
              <div className="mt-1 pt-5 border-t border-[#0B1F1D]/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-bold text-[#0B1F1D]">
                    {currentOffer.pricingMode}
                  </p>
                  <p className="font-mono-num text-xs font-semibold text-[#536965]">
                    WhatsApp direct · {WA_DISPLAY}
                  </p>
                </div>

                <a
                  href={customWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-signal rounded-full px-7 py-3.5 text-sm font-bold whitespace-nowrap shrink-0"
                >
                  Envoyer sur WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
