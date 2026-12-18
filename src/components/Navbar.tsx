import { buildWaUrl } from '../data/darganData';

export function Navbar() {
  const demoUrl = buildWaUrl('Bonjour DARGAN, je veux voir une démo gratuite pour mon restaurant.');

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0B1F1D]/95 border-b border-[#F4EFE6]/10">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-6 py-3.5 md:px-10">
        {/* Zone 1: Single clean wordmark */}
        <a
          href="#top"
          className="flex items-center gap-1.5 font-display text-xl font-bold tracking-[0.2em] text-[#F4EFE6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF5226] focus-visible:outline-offset-4"
          aria-label="DARGAN Accueil"
        >
          <span>D</span>
          <svg className="h-3.5 w-3.5 fill-[#B9975B]" viewBox="0 0 60 60" aria-hidden="true">
            <path fillRule="evenodd" d="M30 0 L60 60 L0 60 Z M30 26 L41 49 L19 49 Z" />
          </svg>
          <span>RG</span>
          <svg className="h-3.5 w-3.5 fill-[#B9975B]" viewBox="0 0 60 60" aria-hidden="true">
            <path fillRule="evenodd" d="M30 0 L60 60 L0 60 Z M30 26 L41 49 L19 49 Z" />
          </svg>
          <span>N</span>
        </a>

        {/* Zone 2: 4 single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#F4EFE6]/80">
          <a
            href="#fuites"
            className="hover:text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0"
          >
            Les 3 erreurs
          </a>
          <a
            href="#experience"
            className="hover:text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0"
          >
            Expérience
          </a>
          <a
            href="#configurateur"
            className="hover:text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0"
          >
            Solutions
          </a>
          <a
            href="#simulateur"
            className="hover:text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0"
          >
            Simulateur
          </a>
        </nav>

        {/* Zone 3: 1 eye-catching CTA */}
        <div className="flex items-center shrink-0">
          <a
            href={demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-signal rounded-full px-5 py-2.5 text-sm font-bold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F4EFE6] focus-visible:outline-offset-2"
          >
            Démo gratuite
          </a>
        </div>
      </div>
    </header>
  );
}
