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
      className="border-t border-[#DBEAFE] bg-white py-14 sm:py-16 dark:border-[#1E3A5F] dark:bg-[#0D172E]"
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
              className="rounded-2xl border border-[#DBEAFE] bg-[#F8FAFC] p-6 transition-colors hover:border-[#93C5FD] dark:border-[#1E3A5F] dark:bg-[#0B1224] dark:hover:border-[#2563EB]/60"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB] dark:bg-[#172B4D] dark:text-[#60A5FA]">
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
