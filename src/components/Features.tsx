import { Award, MousePointerClick, Target, Zap } from 'lucide-react';

const BENEFITS = [
  {
    title: 'Rapide & Efficace',
    description: 'Analyse de compatibilité et lettre complète en moins d\'une minute, sans page blanche.',
    icon: Zap,
  },
  {
    title: 'Personnalisée',
    description: "Chaque lettre relie vos vraies compétences aux exigences de l'offre visée, sans rien inventer.",
    icon: Target,
  },
  {
    title: 'Professionnelle',
    description: 'Structure française complète, trois tons au choix et relecture libre avant export.',
    icon: Award,
  },
  {
    title: 'Simple à utiliser',
    description: 'Importez votre CV, collez l\'offre, téléchargez en PDF ou Word. Aucune inscription.',
    icon: MousePointerClick,
  },
];

export function Features() {
  return (
    <section
      aria-labelledby="features-heading"
      className="border-t border-[#BFDBFE] bg-gradient-to-b from-white to-[#EFF6FF] py-14 sm:py-16 dark:border-[#1E3A5F] dark:from-[#0D172E] dark:to-[#0B1B3A]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            id="features-heading"
            className="text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl dark:text-white"
          >
            Pensé pour des candidatures plus convaincantes
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ title, description, icon: Icon }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#BFDBFE] bg-white p-6 shadow-[0_16px_36px_-24px_rgba(37,99,235,0.45)] transition hover:-translate-y-0.5 hover:border-[#60A5FA] hover:shadow-[0_22px_42px_-22px_rgba(37,99,235,0.55)] dark:border-[#1E3A5F] dark:bg-[#0B1224] dark:hover:border-[#2563EB]/60"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] text-white shadow-md shadow-[#2563EB]/35">
                <Icon className="h-5 w-5" strokeWidth={2} />
              </span>
              <h3 className="mt-4 text-base font-semibold text-[#172554] dark:text-white">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
