import { ArrowUpRight } from 'lucide-react';
import { WA_DISPLAY, buildWaUrl } from '../data/darganData';

export function FinalCtaFooter() {
  const finalWaUrl = buildWaUrl(
    'Bonjour DARGAN, voici ce que je souhaite pour mon commerce :',
  );

  return (
    <>
      <section className="relative bg-[#0B1F1D] text-[#F4EFE6] py-24 md:py-36 px-6 md:px-10 text-center overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(50% 50% at 50% 50%, rgba(185, 151, 91, 0.14) 0%, rgba(11, 31, 29, 0) 72%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B9975B] mb-5">
            WhatsApp direct · {WA_DISPLAY}
          </p>
          <h2
            className="font-display font-extrabold tracking-tight text-[#F4EFE6] leading-[1.0]"
            style={{ fontSize: 'clamp(2.4rem, 5.2vw, 4.75rem)', textWrap: 'balance' }}
          >
            Dis-nous ce que tu veux. On le construit pour toi.
          </h2>
          <p className="mt-5 mx-auto max-w-xl text-base md:text-lg text-[#F4EFE6]/75">
            Chaque projet a son propre tarif selon la solution fournie. Écris-nous directement sur
            WhatsApp pour recevoir ta démo gratuite.
          </p>

          <div className="mt-10">
            <a
              href={finalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-signal inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-base md:text-lg font-bold whitespace-nowrap"
            >
              <span>Écrire sur WhatsApp ({WA_DISPLAY})</span>
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[#081715] text-[#F4EFE6]/65 border-t border-[#F4EFE6]/10 py-8 px-6 md:px-10">
        <div className="mx-auto flex max-w-[1320px] flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <span>DARGAN · Pointe-Noire, République du Congo</span>
          <div className="flex items-center gap-6">
            <a
              href="https://instagram.com/dargan_pnr"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#B9975B] hover:text-[#F4EFE6] transition-colors"
            >
              @dargan_pnr
            </a>
            <a
              href={finalWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-num text-[#F4EFE6]/85 hover:text-[#F4EFE6] transition-colors"
            >
              {WA_DISPLAY}
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
