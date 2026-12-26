import { ShieldCheck } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    title: 'Importez vos documents',
    detail:
      'Ajoutez votre CV au format PDF ou DOCX, puis collez ou importez l’offre d’emploi visée.',
  },
  {
    num: '02',
    title: 'Analyse et mise en correspondance',
    detail:
      'LettMotes extrait vos compétences et expériences réelles pour les relier précisément aux attentes du poste, sans rien inventer.',
  },
  {
    num: '03',
    title: 'Personnalisez et exportez',
    detail:
      'Relisez la mise en page A4, ajustez librement chaque paragraphe dans l’onglet Édition puis téléchargez votre lettre en PDF ou en Word.',
  },
];

export function About() {
  return (
    <section
      id="a-propos"
      aria-labelledby="about-heading"
      className="border-t border-[#BFDBFE] bg-gradient-to-b from-[#EFF6FF] to-white py-16 sm:py-20 dark:border-[#1E3A5F] dark:from-[#0B1B3A] dark:to-[#0B1224]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h2
              id="about-heading"
              className="text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl dark:text-white"
            >
              À propos de LettMotes
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#64748B] sm:text-[15px] dark:text-[#CBD5E1]">
              Rédiger une lettre de motivation convaincante pour chaque candidature demande du temps et de la justesse. LettMotes vous accompagne dans cette étape en structurant un courrier professionnel fidèle à votre véritable parcours.
            </p>
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#DBEAFE] bg-white p-4 dark:border-[#1E3A5F] dark:bg-[#0D172E]">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#1D4ED8] to-[#0EA5E9] text-white shadow-md shadow-[#2563EB]/35">
                <ShieldCheck className="h-4.5 w-4.5" strokeWidth={2} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[#172554] dark:text-white">
                  Confidentialité et exactitude
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                  Vos fichiers sont lus uniquement en mémoire le temps de la génération puis immédiatement écartés. Aucune donnée de CV n&apos;est conservée sur nos serveurs et les informations absentes restent signalées entre crochets pour vous laisser le contrôle.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ol className="divide-y divide-[#DBEAFE] rounded-2xl border border-[#BFDBFE] bg-white px-6 shadow-[0_16px_36px_-24px_rgba(37,99,235,0.45)] dark:divide-[#1E3A5F] dark:border-[#1E3A5F] dark:bg-[#0D172E]">
              {STEPS.map((step) => (
                <li key={step.num} className="flex gap-5 py-6">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#0EA5E9] font-sans text-sm font-bold text-white shadow-md shadow-[#2563EB]/35 tabular-nums">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#172554] dark:text-white">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
