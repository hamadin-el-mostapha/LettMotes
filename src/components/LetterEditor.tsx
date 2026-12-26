import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { CoverLetterData } from '../types/letter.ts';

interface LetterEditorProps {
  letter: CoverLetterData;
  onChange: (next: CoverLetterData) => void;
  onResetOriginal: () => void;
  hasEdits: boolean;
}

const inputClass =
  'w-full rounded-lg border border-[#DBEAFE] bg-[#F8FAFC] px-3 py-2 text-sm text-[#172554] transition-colors placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#244169] dark:bg-[#0B1224] dark:text-white dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA] dark:focus:bg-[#0D172E]';

const labelClass = 'block text-xs font-semibold text-[#172554] dark:text-[#E2E8F0] mb-1.5';

export function LetterEditor({
  letter,
  onChange,
  onResetOriginal,
  hasEdits,
}: LetterEditorProps) {
  const updateSender = (field: keyof CoverLetterData['sender'], value: string) => {
    onChange({
      ...letter,
      sender: { ...letter.sender, [field]: value },
    });
  };

  const updateRecipient = (
    field: keyof CoverLetterData['recipient'],
    value: string
  ) => {
    onChange({
      ...letter,
      recipient: { ...letter.recipient, [field]: value },
    });
  };

  const updateBodyParagraph = (index: number, value: string) => {
    const next = [...letter.bodyParagraphs];
    next[index] = value;
    onChange({ ...letter, bodyParagraphs: next });
  };

  const addBodyParagraph = () => {
    onChange({
      ...letter,
      bodyParagraphs: [...letter.bodyParagraphs, ''],
    });
  };

  const removeBodyParagraph = (index: number) => {
    if (letter.bodyParagraphs.length <= 1) return;
    onChange({
      ...letter,
      bodyParagraphs: letter.bodyParagraphs.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-6 rounded-xl border border-[#BFDBFE] bg-white p-4 shadow-[0_16px_36px_-24px_rgba(37,99,235,0.45)] sm:p-6 dark:border-[#1E3A5F] dark:bg-[#0D172E]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DBEAFE] pb-3 dark:border-[#1E3A5F]">
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          Toutes vos modifications sont immédiatement synchronisées avec l&apos;aperçu et les exports PDF / Word.
        </p>
        {hasEdits && (
          <button
            type="button"
            onClick={onResetOriginal}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#2563EB] transition-colors hover:bg-[#EFF6FF] dark:text-[#60A5FA] dark:hover:bg-[#172B4D]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restaurer la version initiale
          </button>
        )}
      </div>

      {/* Coordonnées expéditeur & destinataire */}
      <div className="grid gap-6 sm:grid-cols-2">
        <fieldset className="space-y-3">
          <legend className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
            Coordonnées de l&apos;expéditeur
          </legend>
          <div>
            <label htmlFor="ed-sender-name" className={labelClass}>
              Nom complet
            </label>
            <input
              id="ed-sender-name"
              type="text"
              value={letter.sender.fullName}
              onChange={(e) => updateSender('fullName', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="ed-sender-address" className={labelClass}>
              Adresse
            </label>
            <input
              id="ed-sender-address"
              type="text"
              value={letter.sender.address}
              onChange={(e) => updateSender('address', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="ed-sender-phone" className={labelClass}>
              Téléphone
            </label>
            <input
              id="ed-sender-phone"
              type="text"
              value={letter.sender.phone}
              onChange={(e) => updateSender('phone', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="ed-sender-email" className={labelClass}>
              E-mail
            </label>
            <input
              id="ed-sender-email"
              type="email"
              value={letter.sender.email}
              onChange={(e) => updateSender('email', e.target.value)}
              className={inputClass}
            />
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
            Coordonnées du destinataire
          </legend>
          <div>
            <label htmlFor="ed-rec-company" className={labelClass}>
              Entreprise
            </label>
            <input
              id="ed-rec-company"
              type="text"
              value={letter.recipient.companyName}
              onChange={(e) => updateRecipient('companyName', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="ed-rec-contact" className={labelClass}>
              Service ou contact
            </label>
            <input
              id="ed-rec-contact"
              type="text"
              value={letter.recipient.contactOrDepartment}
              onChange={(e) => updateRecipient('contactOrDepartment', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="ed-rec-address" className={labelClass}>
              Adresse de l&apos;entreprise
            </label>
            <input
              id="ed-rec-address"
              type="text"
              value={letter.recipient.address}
              onChange={(e) => updateRecipient('address', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="ed-date-place" className={labelClass}>
              Date et lieu
            </label>
            <input
              id="ed-date-place"
              type="text"
              value={letter.dateAndPlace}
              onChange={(e) => onChange({ ...letter, dateAndPlace: e.target.value })}
              className={inputClass}
            />
          </div>
        </fieldset>
      </div>

      {/* Objet et formule d'appel */}
      <div className="grid gap-4 border-t border-[#DBEAFE] pt-5 sm:grid-cols-3 dark:border-[#1E3A5F]">
        <div className="sm:col-span-2">
          <label htmlFor="ed-subject" className={labelClass}>
            Objet
          </label>
          <input
            id="ed-subject"
            type="text"
            value={letter.subject}
            onChange={(e) => onChange({ ...letter, subject: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="ed-salutation" className={labelClass}>
            Formule d&apos;appel
          </label>
          <input
            id="ed-salutation"
            type="text"
            value={letter.salutation}
            onChange={(e) => onChange({ ...letter, salutation: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      {/* Corps de la lettre */}
      <div className="space-y-4 border-t border-[#DBEAFE] pt-5 dark:border-[#1E3A5F]">
        <div>
          <label htmlFor="ed-intro" className={labelClass}>
            Introduction
          </label>
          <textarea
            id="ed-intro"
            rows={3}
            value={letter.introduction}
            onChange={(e) => onChange({ ...letter, introduction: e.target.value })}
            className={`${inputClass} resize-y leading-relaxed`}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#172554] dark:text-[#E2E8F0]">
              Développement
            </span>
            {letter.bodyParagraphs.length < 5 && (
              <button
                type="button"
                onClick={addBodyParagraph}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium text-[#2563EB] transition-colors hover:bg-[#EFF6FF] dark:text-[#60A5FA] dark:hover:bg-[#172B4D]"
              >
                <Plus className="h-3.5 w-3.5" />
                Ajouter un paragraphe
              </button>
            )}
          </div>

          {letter.bodyParagraphs.map((para, index) => (
            <div key={index} className="space-y-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`ed-body-${index}`}
                  className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]"
                >
                  Paragraphe {index + 1}
                </label>
                {letter.bodyParagraphs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBodyParagraph(index)}
                    aria-label={`Supprimer le paragraphe ${index + 1}`}
                    className="inline-flex items-center gap-1 text-[11px] text-[#64748B] transition-colors hover:text-red-600 dark:text-[#94A3B8] dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3 w-3" />
                    Supprimer
                  </button>
                )}
              </div>
              <textarea
                id={`ed-body-${index}`}
                rows={4}
                value={para}
                onChange={(e) => updateBodyParagraph(index, e.target.value)}
                className={`${inputClass} resize-y leading-relaxed`}
              />
            </div>
          ))}
        </div>

        <div>
          <label htmlFor="ed-conclusion" className={labelClass}>
            Conclusion
          </label>
          <textarea
            id="ed-conclusion"
            rows={3}
            value={letter.conclusion}
            onChange={(e) => onChange({ ...letter, conclusion: e.target.value })}
            className={`${inputClass} resize-y leading-relaxed`}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="ed-closing" className={labelClass}>
              Formule de politesse
            </label>
            <textarea
              id="ed-closing"
              rows={2}
              value={letter.closingFormula}
              onChange={(e) =>
                onChange({ ...letter, closingFormula: e.target.value })
              }
              className={`${inputClass} resize-y leading-relaxed`}
            />
          </div>
          <div>
            <label htmlFor="ed-signature" className={labelClass}>
              Signature
            </label>
            <input
              id="ed-signature"
              type="text"
              value={letter.signature}
              onChange={(e) => onChange({ ...letter, signature: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
