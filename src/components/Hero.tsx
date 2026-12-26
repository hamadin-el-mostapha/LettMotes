import { ArrowDownRight, FileCheck2, FileText, Briefcase } from 'lucide-react';

export function Hero() {
  return (
    <section
      id="accueil"
      className="relative overflow-hidden border-b border-[#BFDBFE] bg-gradient-to-br from-white via-[#EFF6FF] to-[#DBEAFE] dark:border-[#1E3A5F] dark:from-[#0D172E] dark:via-[#0B1B3A] dark:to-[#102A52]"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Colonne gauche : texte & CTA */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8] dark:border-[#244169] dark:bg-[#111E38] dark:text-[#93C5FD]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB] dark:bg-[#60A5FA]" />
              LettMotes — Générateur de lettres de motivation IA
            </p>

            <h1 className="mt-5 text-[clamp(2.25rem,4.2vw,3.5rem)] font-extrabold leading-[1.08] tracking-tight text-[#172554] dark:text-white">
              Votre CV + l&apos;offre d&apos;emploi ={' '}
              <span className="bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] bg-clip-text text-transparent dark:from-[#60A5FA] dark:via-[#38BDF8] dark:to-[#7DD3FC]">
                une lettre qui convainc
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#64748B] sm:text-[17px] dark:text-[#CBD5E1]">
              Notre IA analyse votre CV et l&apos;offre d&apos;emploi pour créer une lettre de motivation personnalisée, professionnelle et convaincante.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#workspace"
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#2563EB]/35 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0D172E]"
              >
                Créer ma lettre maintenant
                <ArrowDownRight className="h-4 w-4" strokeWidth={2.2} />
              </a>
              <a
                href="#a-propos"
                className="inline-flex min-h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-xl border border-[#BFDBFE] bg-white px-5 py-3 text-sm font-semibold text-[#172554] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 dark:border-[#244169] dark:bg-transparent dark:text-[#E2E8F0] dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA] dark:focus-visible:ring-offset-[#0D172E]"
              >
                Comment ça fonctionne
              </a>
            </div>

            <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-medium text-[#475569] dark:text-[#94A3B8]">
              <span>Sans inscription</span>
              <span aria-hidden="true" className="text-[#93C5FD]">·</span>
              <span>Votre CV n&apos;est jamais stocké</span>
              <span aria-hidden="true" className="text-[#93C5FD]">·</span>
              <span>Export PDF &amp; Word</span>
            </p>
          </div>

          {/* Colonne droite : illustration éditoriale vectorielle nette en bleu et blanc */}
          <div className="flex items-stretch lg:col-span-6">
            <div
              aria-hidden="true"
              className="relative flex w-full flex-col justify-center overflow-hidden rounded-2xl border border-[#BFDBFE] bg-gradient-to-br from-white via-[#EFF6FF] to-[#E0F2FE] p-6 shadow-[0_24px_50px_-28px_rgba(37,99,235,0.55)] sm:p-8 dark:border-[#244169] dark:from-[#111E38] dark:via-[#0F2447] dark:to-[#0C2A45]"
            >
              {/* Grille géométrique subtile en arrière-plan */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full opacity-50 dark:opacity-20"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <pattern
                    id="lettmotes-grid"
                    width="32"
                    height="32"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 32 0 L 0 0 0 32"
                      fill="none"
                      stroke="#BFDBFE"
                      strokeWidth="0.8"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#lettmotes-grid)" />
              </svg>

              <div className="relative z-10 mx-auto w-full max-w-md space-y-5">
                {/* Ligne supérieure : CV + Offre */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#DBEAFE] bg-white p-4 shadow-[0_8px_24px_-16px_rgba(23,37,84,0.28)] dark:border-[#244169] dark:bg-[#0D172E]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#172554] dark:text-[#E2E8F0]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#EFF6FF] text-[#2563EB] dark:bg-[#1A2D52] dark:text-[#60A5FA]">
                        <FileText className="h-3.5 w-3.5" strokeWidth={2} />
                      </span>
                      <span>Votre CV</span>
                    </div>
                    <div className="mt-3 space-y-2">
                      <div className="h-2 w-4/5 rounded-full bg-[#172554]/15 dark:bg-white/20" />
                      <div className="h-1.5 w-full rounded-full bg-[#DBEAFE] dark:bg-[#1E3A5F]" />
                      <div className="h-1.5 w-3/4 rounded-full bg-[#DBEAFE] dark:bg-[#1E3A5F]" />
                      <div className="pt-1 text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                        PDF ou DOCX
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#DBEAFE] bg-white p-4 shadow-[0_8px_24px_-16px_rgba(23,37,84,0.28)] dark:border-[#244169] dark:bg-[#0D172E]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#172554] dark:text-[#E2E8F0]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#EFF6FF] text-[#2563EB] dark:bg-[#1A2D52] dark:text-[#60A5FA]">
                        <Briefcase className="h-3.5 w-3.5" strokeWidth={2} />
                      </span>
                      <span>Offre d&apos;emploi</span>
                    </div>
                    <div className="mt-3 space-y-2">
                      <div className="h-2 w-3/4 rounded-full bg-[#2563EB]/25 dark:bg-[#60A5FA]/30" />
                      <div className="h-1.5 w-full rounded-full bg-[#DBEAFE] dark:bg-[#1E3A5F]" />
                      <div className="h-1.5 w-5/6 rounded-full bg-[#DBEAFE] dark:bg-[#1E3A5F]" />
                      <div className="pt-1 text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                        Texte ou fichier
                      </div>
                    </div>
                  </div>
                </div>

                {/* Connecteurs géométriques */}
                <div className="relative h-8 w-full">
                  <svg
                    viewBox="0 0 360 32"
                    fill="none"
                    className="h-full w-full text-[#2563EB] dark:text-[#60A5FA]"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M 90 0 C 90 18, 180 12, 180 30"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                    />
                    <path
                      d="M 270 0 C 270 18, 180 12, 180 30"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                    />
                    <circle cx="180" cy="29" r="3" fill="currentColor" />
                  </svg>
                </div>

                {/* Feuille de lettre de motivation finale */}
                <div className="rounded-xl border border-[#BFDBFE] bg-white p-5 shadow-[0_18px_40px_-20px_rgba(23,37,84,0.3)] dark:border-[#2C4E7D] dark:bg-[#0B1224]">
                  <div className="flex items-start justify-between border-b border-[#EFF6FF] pb-3 dark:border-[#1E3A5F]">
                    <div>
                      <p className="text-[11px] font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                        Lettre générée · Format A4
                      </p>
                      <p className="mt-1 font-serif text-sm font-semibold text-[#172554] dark:text-white">
                        Objet : Candidature au poste visé
                      </p>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] text-white shadow-md shadow-[#2563EB]/40">
                      <FileCheck2 className="h-4 w-4" strokeWidth={2} />
                    </span>
                  </div>

                  <div className="mt-3.5 space-y-2.5 font-serif text-[12.5px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                    <p>Madame, Monsieur,</p>
                    <p className="text-[#475569] dark:text-[#94A3B8]">
                      Votre recherche retient toute mon attention. Fort de mon parcours, je souhaite mettre mes compétences au service de vos projets...
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#EFF6FF] pt-3 text-[11px] font-medium text-[#64748B] dark:border-[#1E3A5F] dark:text-[#94A3B8]">
                    <span>Structure française complète</span>
                    <span className="font-semibold text-[#172554] dark:text-[#E2E8F0]">
                      PDF · Word (.docx)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
