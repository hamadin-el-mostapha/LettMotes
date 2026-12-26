import { FileText } from 'lucide-react';
import { Fragment } from 'react';
import type { CoverLetterData, LetterAnalysis, LetterFont } from '../types/letter.ts';

function renderTextWithPlaceholders(text: string) {
  if (!text) return null;
  const parts = text.split(/(\[[^\]\n]{2,90}\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith('[') && part.endsWith(']')) {
      return (
        <mark
          key={idx}
          className="rounded bg-[#EFF6FF] px-1 py-0.5 text-[#1D4ED8] ring-1 ring-inset ring-[#BFDBFE]"
        >
          {part}
        </mark>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

interface LetterPreviewProps {
  letter: CoverLetterData | null;
  analysis: LetterAnalysis | null;
  font: LetterFont;
  isGenerating: boolean;
  loadingStepLabel: string;
}

export function LetterPreview({
  letter,
  analysis,
  font,
  isGenerating,
  loadingStepLabel,
}: LetterPreviewProps) {
  if (isGenerating) {
    return (
      <div className="flex min-h-[540px] flex-col items-center justify-center rounded-xl border border-[#BFDBFE] bg-gradient-to-br from-[#EFF6FF] to-[#E0F2FE] px-6 py-12 text-center dark:border-[#1E3A5F] dark:bg-[#0B1224]">
        <div
          aria-hidden="true"
          className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#DBEAFE] border-t-[#2563EB] dark:border-[#1E3A5F] dark:border-t-[#60A5FA]"
        />
        <p className="mt-5 text-base font-semibold text-[#172554] dark:text-white">
          {loadingStepLabel}
        </p>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
          Nous comparons uniquement les éléments présents dans vos documents pour rédiger une lettre fidèle à votre parcours.
        </p>
      </div>
    );
  }

  if (!letter) {
    return (
      <div className="flex min-h-[540px] flex-col items-center justify-center rounded-xl border border-[#BFDBFE] bg-gradient-to-br from-[#EFF6FF] to-[#E0F2FE] px-6 py-12 text-center dark:border-[#1E3A5F] dark:bg-[#0B1224]">
        {/* Aperçu silencieux d'une feuille A4 structurée */}
        <div
          aria-hidden="true"
          className="w-full max-w-[240px] rounded-lg border border-[#DBEAFE] bg-white p-5 text-left shadow-[0_12px_30px_-20px_rgba(23,37,84,0.22)] dark:border-[#244169] dark:bg-[#0D172E]"
        >
          <div className="space-y-1.5">
            <div className="h-2 w-20 rounded bg-[#172554]/20 dark:bg-white/25" />
            <div className="h-1.5 w-28 rounded bg-[#DBEAFE] dark:bg-[#1E3A5F]" />
            <div className="h-1.5 w-24 rounded bg-[#DBEAFE] dark:bg-[#1E3A5F]" />
          </div>
          <div className="mt-4 ml-auto w-24 space-y-1.5">
            <div className="h-2 w-full rounded bg-[#2563EB]/25 dark:bg-[#60A5FA]/30" />
            <div className="h-1.5 w-20 ml-auto rounded bg-[#DBEAFE] dark:bg-[#1E3A5F]" />
          </div>
          <div className="mt-5 h-2 w-36 rounded bg-[#172554]/15 dark:bg-white/20" />
          <div className="mt-4 space-y-1.5">
            <div className="h-1.5 w-full rounded bg-[#EFF6FF] dark:bg-[#162747]" />
            <div className="h-1.5 w-full rounded bg-[#EFF6FF] dark:bg-[#162747]" />
            <div className="h-1.5 w-4/5 rounded bg-[#EFF6FF] dark:bg-[#162747]" />
          </div>
          <div className="mt-3 space-y-1.5">
            <div className="h-1.5 w-full rounded bg-[#EFF6FF] dark:bg-[#162747]" />
            <div className="h-1.5 w-11/12 rounded bg-[#EFF6FF] dark:bg-[#162747]" />
            <div className="h-1.5 w-2/3 rounded bg-[#EFF6FF] dark:bg-[#162747]" />
          </div>
          <div className="mt-5 ml-auto h-2 w-16 rounded bg-[#172554]/20 dark:bg-white/25" />
        </div>

        <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-[#172554] dark:text-white">
          <FileText className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" strokeWidth={2} />
          <span>Votre lettre A4 apparaîtra ici</span>
        </div>
        <p className="mt-2 max-w-md text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
          Importez votre CV et ajoutez l&apos;offre d&apos;emploi à gauche, puis cliquez sur{' '}
          <strong className="font-semibold text-[#172554] dark:text-[#E2E8F0]">
            Analyser mon profil
          </strong>
          . Vous pourrez ensuite la modifier librement avant l&apos;export PDF ou Word.
        </p>
      </div>
    );
  }

  const fontClass = font === 'serif' ? 'font-serif' : 'font-sans';
  const subjectText = letter.subject.toLowerCase().startsWith('objet')
    ? letter.subject
    : `Objet : ${letter.subject}`;

  return (
    <div className="space-y-5">
      {/* Bureau clair/sombre accueillant la feuille A4 blanche */}
      <div className="rounded-xl border border-[#DBEAFE] bg-[#F1F5F9] p-3 sm:p-6 dark:border-[#1E3A5F] dark:bg-[#0B1224]">
        <article
          aria-label="Aperçu A4 de votre lettre de motivation"
          className={`a4-paper mx-auto flex min-h-[680px] w-full max-w-[680px] flex-col rounded-md border border-[#E2E8F0] bg-white px-6 py-8 text-[#0F172A] shadow-[0_24px_50px_-24px_rgba(37,99,235,0.5)] ring-1 ring-[#BFDBFE] sm:px-12 sm:py-12 ${fontClass}`}
        >
          {/* 1. Coordonnées de l'expéditeur */}
          <div className="text-[13.5px] leading-relaxed">
            <p className="text-[15.5px] font-bold text-[#172554]">
              {renderTextWithPlaceholders(letter.sender.fullName)}
            </p>
            {letter.sender.address && (
              <p className="text-[#475569]">
                {renderTextWithPlaceholders(letter.sender.address)}
              </p>
            )}
            {letter.sender.phone && (
              <p className="text-[#475569]">
                {renderTextWithPlaceholders(letter.sender.phone)}
              </p>
            )}
            {letter.sender.email && (
              <p className="text-[#475569]">
                {renderTextWithPlaceholders(letter.sender.email)}
              </p>
            )}
          </div>

          {/* 2. Coordonnées du destinataire */}
          <div className="mt-6 text-right text-[13.5px] leading-relaxed sm:mt-4">
            <p className="font-bold text-[#172554]">
              {renderTextWithPlaceholders(letter.recipient.companyName)}
            </p>
            {letter.recipient.contactOrDepartment && (
              <p className="text-[#475569]">
                {renderTextWithPlaceholders(letter.recipient.contactOrDepartment)}
              </p>
            )}
            {letter.recipient.address && (
              <p className="text-[#475569]">
                {renderTextWithPlaceholders(letter.recipient.address)}
              </p>
            )}
          </div>

          {/* 3. Date et lieu */}
          <p className="mt-6 border-b border-[#DBEAFE] pb-4 text-right text-[13.5px] text-[#334155]">
            {renderTextWithPlaceholders(letter.dateAndPlace)}
          </p>

          {/* 4. Objet */}
          <p className="mt-6 text-[14px] font-bold text-[#172554]">
            {renderTextWithPlaceholders(subjectText)}
          </p>

          {/* 5. Formule d'appel */}
          <p className="mt-6 text-[14px] text-[#0F172A]">
            {renderTextWithPlaceholders(letter.salutation)}
          </p>

          {/* 6. Introduction, 7. Développement, 8. Conclusion */}
          <div className="mt-4 space-y-4 text-justify text-[13.8px] leading-[1.72] text-[#1E293B]">
            <p>{renderTextWithPlaceholders(letter.introduction)}</p>
            {letter.bodyParagraphs
              .filter((p) => p.trim().length > 0)
              .map((paragraph, index) => (
                <p key={index}>{renderTextWithPlaceholders(paragraph)}</p>
              ))}
            <p>{renderTextWithPlaceholders(letter.conclusion)}</p>
          </div>

          {/* 9. Formule de politesse */}
          <p className="mt-5 text-justify text-[13.8px] leading-[1.72] text-[#1E293B]">
            {renderTextWithPlaceholders(letter.closingFormula)}
          </p>

          {/* 10. Signature */}
          <div className="mt-auto pt-10 text-right">
            <p className="text-[14.5px] font-bold text-[#172554]">
              {renderTextWithPlaceholders(letter.signature || letter.sender.fullName)}
            </p>
          </div>
        </article>
      </div>

      {/* Résumé sobre d'analyse (texte brut séparé par ·, aucun badge/pill) */}
      {analysis && (
        <div className="border-t border-[#DBEAFE] pt-4 text-xs leading-relaxed text-[#64748B] dark:border-[#1E3A5F] dark:text-[#94A3B8]">
          <div className="space-y-2">
            {analysis.matchedSkills.length > 0 && (
              <p>
                <span className="font-semibold text-[#172554] dark:text-[#E2E8F0]">
                  Compétences retenues :{' '}
                </span>
                {analysis.matchedSkills.join(' · ')}
              </p>
            )}
            {analysis.relevantExperiences.length > 0 && (
              <p>
                <span className="font-semibold text-[#172554] dark:text-[#E2E8F0]">
                  Points clés mobilisés :{' '}
                </span>
                {analysis.relevantExperiences.join(' · ')}
              </p>
            )}
            {analysis.missingInformation.length > 0 && (
              <p>
                <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                  À compléter dans l&apos;onglet Édition :{' '}
                </span>
                {analysis.missingInformation.join(' · ')}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
