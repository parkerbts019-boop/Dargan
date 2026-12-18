import { useState } from 'react';
import { WA_DISPLAY, buildWaUrl, formatFcfa } from '../data/darganData';

export function LossCalculator() {
  const [missedCallsWeek, setMissedCallsWeek] = useState(6);
  const [remadeDishesWeek, setRemadeDishesWeek] = useState(4);
  const [dmMenuWeek, setDmMenuWeek] = useState(12);
  const [avgTicket, setAvgTicket] = useState(5500);

  const missedLossMonth = missedCallsWeek * 4 * avgTicket;
  const remadeLossMonth = remadeDishesWeek * 4 * Math.round(avgTicket * 0.65);
  const dmLossMonth = dmMenuWeek * 4 * Math.round(avgTicket * 0.5);
  const totalLossMonth = missedLossMonth + remadeLossMonth + dmLossMonth;

  const waSimUrl = buildWaUrl(
    `Bonjour DARGAN, d’après le simulateur je perds environ ${formatFcfa(totalLossMonth)} par mois (appels manqués, plats refaits, DM). Je veux une solution adaptée pour mon restaurant.`,
  );

  return (
    <section id="simulateur" className="relative bg-[#F4EFE6] text-[#0B1F1D] py-24 md:py-32">
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        {/* Interactive Loss Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 rounded-3xl bg-[#EAE2D3] border border-[#0B1F1D]/12 p-7 md:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#536965] mb-3">
                03 · Simulateur de pertes réelles
              </p>
              <h2
                className="font-display font-bold tracking-tight text-[#0B1F1D] leading-[1.06]"
                style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
              >
                Combien ton restaurant laisse partir chaque mois ?
              </h2>
              <p className="mt-3 text-sm text-[#0B1F1D]/75">
                Ajuste les 4 curseurs avec les chiffres réels de ta semaine.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <label className="block">
                  <div className="flex items-baseline justify-between gap-2 text-sm font-semibold text-[#0B1F1D]">
                    <span>Appels manqués / semaine</span>
                    <output className="font-mono-num text-base font-bold text-[#FF5226]">
                      {missedCallsWeek}
                    </output>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    value={missedCallsWeek}
                    onChange={(e) => setMissedCallsWeek(Number(e.target.value))}
                    className="dargan-range mt-3"
                  />
                </label>

                <label className="block">
                  <div className="flex items-baseline justify-between gap-2 text-sm font-semibold text-[#0B1F1D]">
                    <span>Plats refaits par erreur / sem.</span>
                    <output className="font-mono-num text-base font-bold text-[#FF5226]">
                      {remadeDishesWeek}
                    </output>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    value={remadeDishesWeek}
                    onChange={(e) => setRemadeDishesWeek(Number(e.target.value))}
                    className="dargan-range mt-3"
                  />
                </label>

                <label className="block">
                  <div className="flex items-baseline justify-between gap-2 text-sm font-semibold text-[#0B1F1D]">
                    <span>Demandes de menu en DM / sem.</span>
                    <output className="font-mono-num text-base font-bold text-[#FF5226]">
                      {dmMenuWeek}
                    </output>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    value={dmMenuWeek}
                    onChange={(e) => setDmMenuWeek(Number(e.target.value))}
                    className="dargan-range mt-3"
                  />
                </label>

                <label className="block">
                  <div className="flex items-baseline justify-between gap-2 text-sm font-semibold text-[#0B1F1D]">
                    <span>Panier moyen client (FCFA)</span>
                    <output className="font-mono-num text-base font-bold text-[#0B1F1D]">
                      {formatFcfa(avgTicket)}
                    </output>
                  </div>
                  <input
                    type="range"
                    min={1500}
                    max={25000}
                    step={500}
                    value={avgTicket}
                    onChange={(e) => setAvgTicket(Number(e.target.value))}
                    className="dargan-range mt-3"
                  />
                </label>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#0B1F1D]/10 grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-[#536965]">Appels manqués</p>
                <p className="mt-1 font-mono-num font-bold text-sm text-[#0B1F1D]">
                  {formatFcfa(missedLossMonth)}
                </p>
              </div>
              <div>
                <p className="text-[#536965]">Plats refaits</p>
                <p className="mt-1 font-mono-num font-bold text-sm text-[#0B1F1D]">
                  {formatFcfa(remadeLossMonth)}
                </p>
              </div>
              <div>
                <p className="text-[#536965]">Menus DM perdus</p>
                <p className="mt-1 font-mono-num font-bold text-sm text-[#0B1F1D]">
                  {formatFcfa(dmLossMonth)}
                </p>
              </div>
            </div>
          </div>

          {/* Right Result Card (No DARGAN service price!) */}
          <div className="lg:col-span-5 rounded-3xl bg-[#0B1F1D] text-[#F4EFE6] p-7 md:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B9975B]">
                Manque à gagner estimé
              </p>
              <p className="mt-4 font-mono-num font-bold text-[#FF5226] tracking-tight leading-none text-4xl md:text-5xl">
                {formatFcfa(totalLossMonth)}
              </p>
              <p className="mt-2 text-sm text-[#F4EFE6]/70">
                perdus chaque mois sur des commandes déjà à ta portée.
              </p>

              <div className="mt-8 rounded-2xl bg-[#122E2B] border border-[#F4EFE6]/10 p-5">
                <p className="text-xs font-semibold text-[#B9975B] uppercase tracking-wider">
                  Solution &amp; tarif sur-mesure
                </p>
                <p className="mt-2 text-sm text-[#F4EFE6]/85 leading-relaxed">
                  Chaque restaurant est unique : notre accompagnement dépend uniquement de la solution
                  dont tu as besoin. Écris-nous directement sur WhatsApp au{' '}
                  <span className="font-mono-num font-bold text-[#F4EFE6]">{WA_DISPLAY}</span>.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <a
                href={waSimUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-signal block w-full text-center rounded-full px-6 py-4 text-base font-bold"
              >
                Envoyer mon besoin sur WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* 3-Step Launch Method */}
        <div id="etapes" className="mt-24 pt-16 border-t border-[#0B1F1D]/12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#536965] mb-3">
            04 · Comment on avance ensemble
          </p>
          <h2
            className="font-display font-bold tracking-tight text-[#0B1F1D]"
            style={{ fontSize: 'clamp(1.9rem, 3.5vw, 3rem)' }}
          >
            Zéro risque avant de payer
          </h2>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t-2 border-[#0B1F1D] pt-5">
              <span className="font-mono-num text-sm font-bold text-[#FF5226]">01.</span>
              <h3 className="mt-2 font-display text-xl font-bold text-[#0B1F1D]">
                Tu nous expliques ton besoin
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#0B1F1D]/75">
                Dis-nous directement sur WhatsApp ce que tu veux corriger : appels manqués,
                erreurs cuisine, QR Codes ou fidélité.
              </p>
            </div>

            <div className="border-t-2 border-[#0B1F1D] pt-5">
              <span className="font-mono-num text-sm font-bold text-[#FF5226]">02.</span>
              <h3 className="mt-2 font-display text-xl font-bold text-[#0B1F1D]">
                Démo gratuite avec tes photos
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#0B1F1D]/75">
                On monte une vraie maquette avec tes plats et on te propose un tarif sur-mesure
                adapté à la solution choisie.
              </p>
            </div>

            <div className="border-t-2 border-[#0B1F1D] pt-5">
              <span className="font-mono-num text-sm font-bold text-[#FF5226]">03.</span>
              <h3 className="mt-2 font-display text-xl font-bold text-[#0B1F1D]">
                En ligne en 72h à Pointe-Noire
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#0B1F1D]/75">
                On active ton site, on te livre tes chevalets QR Code et les commandes nettes
                arrivent sur ton WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
