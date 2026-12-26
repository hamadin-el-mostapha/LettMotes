import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

const FAQ_ITEMS = [
  {
    question: 'Quels formats de fichiers sont acceptés pour mon CV et l’offre ?',
    answer:
      'Vous pouvez importer des documents au format PDF ou Word (.docx) d’une taille maximale de 5 Mo. Pour l’offre d’emploi, vous pouvez également coller directement son texte dans la zone dédiée.',
  },
  {
    question: 'L’IA risque-t-elle d’inventer des diplômes ou des expériences ?',
    answer:
      'Non. LettMotes est conçu pour s’appuyer exclusivement sur le contenu réel de votre CV et de l’offre d’emploi. Si une coordonnée ou une information essentielle manque (adresse, téléphone, nom du contact), un marqueur entre crochets est inséré afin que vous puissiez le compléter vous-même.',
  },
  {
    question: 'Puis-je modifier la lettre avant de la télécharger ?',
    answer:
      'Oui. Utilisez l’onglet Édition pour corriger une tournure, changer l’objet, la date, vos coordonnées ou ajouter un paragraphe. Toutes vos modifications s’affichent en temps réel dans l’aperçu A4 et sont incluses dans les fichiers PDF et Word téléchargés.',
  },
  {
    question: 'Mes CV et mes données personnelles sont-ils stockés ?',
    answer:
      'Vos fichiers importés sont traités temporairement en mémoire pour extraire leur texte et ne sont pas enregistrés sur le disque ni conservés durablement. L’historique des lettres générées reste uniquement stocké localement dans votre navigateur.',
  },
  {
    question: 'Quelle différence entre le téléchargement PDF et Word ?',
    answer:
      'Le PDF fige la mise en page A4 et est prêt à être envoyé immédiatement avec votre candidature. Le fichier Word (.docx) conserve la structure complète tout en vous permettant de continuer la mise en forme dans Microsoft Word, LibreOffice ou Google Docs.',
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-t border-[#BFDBFE] bg-gradient-to-b from-white to-[#EFF6FF] py-16 sm:py-20 dark:border-[#1E3A5F] dark:from-[#0D172E] dark:to-[#0B1B3A]"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2
            id="faq-heading"
            className="text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl dark:text-white"
          >
            Questions fréquentes
          </h2>
          <p className="mt-2.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Tout ce qu&apos;il faut savoir pour préparer votre candidature sereinement.
          </p>
        </div>

        <div className="mt-10 divide-y divide-[#DBEAFE] rounded-2xl border border-[#BFDBFE] bg-white shadow-[0_16px_36px_-24px_rgba(37,99,235,0.45)] dark:divide-[#1E3A5F] dark:border-[#1E3A5F] dark:bg-[#0B1224]">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#172554] transition-colors hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB] sm:px-6 sm:py-5 sm:text-[15px] dark:text-white dark:hover:text-[#60A5FA]"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-4.5 w-4.5 shrink-0 text-[#2563EB] transition-transform duration-200 dark:text-[#60A5FA] ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm leading-relaxed text-[#64748B] sm:px-6 dark:text-[#CBD5E1]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
