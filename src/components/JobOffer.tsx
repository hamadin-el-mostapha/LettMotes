import { AlertCircle, FileText, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { formatFileSize } from '../utils/storage.ts';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTS = ['.pdf', '.docx'];

function validateOfferFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  if (!ALLOWED_EXTS.some((ext) => lower.endsWith(ext))) {
    return 'Format non pris en charge. Importez un fichier PDF ou DOCX.';
  }
  if (file.size === 0) {
    return 'Le fichier sélectionné est vide.';
  }
  if (file.size > MAX_BYTES) {
    return `Le fichier dépasse 5 Mo (${formatFileSize(file.size)}).`;
  }
  return null;
}

interface JobOfferProps {
  text: string;
  onTextChange: (value: string) => void;
  file: File | null;
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
}

export function JobOffer({
  text,
  onTextChange,
  file,
  onFileChange,
  disabled,
}: JobOfferProps) {
  const [mode, setMode] = useState<'paste' | 'upload'>('paste');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelected = (selected: File | null) => {
    if (!selected) return;
    const validationError = validateOfferFile(selected);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onFileChange(selected);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    handleSelected(e.dataTransfer.files?.[0] ?? null);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleSelected(e.target.files?.[0] ?? null);
    e.target.value = '';
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="job-offer-textarea"
          className="text-sm font-semibold text-[#172554] dark:text-white"
        >
          <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#0EA5E9] align-middle text-xs font-bold text-white shadow-md shadow-[#2563EB]/35">2</span>Ajouter l&apos;offre d&apos;emploi
        </label>

        {/* Sélecteur segmenté Coller / Fichier */}
        <div className="inline-flex items-center rounded-lg bg-[#EFF6FF] p-0.5 dark:bg-[#0B1224]">
          <button
            type="button"
            disabled={disabled}
            onClick={() => setMode('paste')}
            className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              mode === 'paste'
                ? 'bg-white text-[#172554] shadow-sm dark:bg-[#1A2D52] dark:text-white'
                : 'text-[#64748B] hover:text-[#172554] dark:text-[#94A3B8] dark:hover:text-white'
            }`}
          >
            Coller le texte
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setMode('upload')}
            className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              mode === 'upload'
                ? 'bg-white text-[#172554] shadow-sm dark:bg-[#1A2D52] dark:text-white'
                : 'text-[#64748B] hover:text-[#172554] dark:text-[#94A3B8] dark:hover:text-white'
            }`}
          >
            Importer un fichier
          </button>
        </div>
      </div>

      {mode === 'paste' ? (
        <div className="space-y-1.5">
          <textarea
            id="job-offer-textarea"
            rows={7}
            disabled={disabled}
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder="Collez ici le contenu de l'offre d'emploi..."
            className="w-full resize-y rounded-xl border border-[#DBEAFE] bg-[#F8FAFC] px-3.5 py-3 text-sm leading-relaxed text-[#172554] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 disabled:opacity-60 dark:border-[#244169] dark:bg-[#0B1224] dark:text-white dark:placeholder:text-[#64748B] dark:focus:border-[#60A5FA] dark:focus:bg-[#0D172E]"
          />
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
            <span>Intitulé, missions, profil recherché, entreprise…</span>
            <span className="tabular-nums">{text.trim().length} car.</span>
          </div>
          {file && (
            <p className="text-xs text-[#2563EB] dark:text-[#60A5FA]">
              Document joint : {file.name} (sera combiné avec le texte collé)
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleChange}
            className="hidden"
            disabled={disabled}
          />

          {!file ? (
            <div
              role="button"
              tabIndex={0}
              onDragOver={(e) => {
                e.preventDefault();
                if (!disabled) setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => !disabled && inputRef.current?.click()}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
                  e.preventDefault();
                  inputRef.current?.click();
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                isDragging
                  ? 'border-[#2563EB] bg-[#EFF6FF] dark:border-[#60A5FA] dark:bg-[#172B4D]'
                  : 'border-[#BFDBFE] bg-[#F8FAFC] hover:border-[#2563EB]/70 hover:bg-[#EFF6FF]/60 dark:border-[#244169] dark:bg-[#0B1224] dark:hover:border-[#60A5FA]/70 dark:hover:bg-[#111E38]'
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#0EA5E9] text-white shadow-md shadow-[#2563EB]/35">
                <UploadCloud className="h-5 w-5" strokeWidth={1.9} />
              </span>
              <p className="mt-2.5 text-sm font-medium text-[#172554] dark:text-white">
                Importer l&apos;offre (PDF ou DOCX)
              </p>
              <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                Glissez-déposez ou cliquez pour sélectionner (max 5 Mo)
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 dark:border-[#244169] dark:bg-[#111E38]">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#2563EB] dark:bg-[#0D172E] dark:text-[#60A5FA]">
                  <FileText className="h-5 w-5" strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#172554] dark:text-white">
                    {file.name}
                  </p>
                  <p className="text-xs text-[#64748B] tabular-nums dark:text-[#94A3B8]">
                    {formatFileSize(file.size)} · {file.name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'DOCX'}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => inputRef.current?.click()}
                  title="Remplacer l'offre"
                  aria-label="Remplacer l'offre"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#172554] transition-colors hover:bg-white hover:text-[#2563EB] dark:text-[#E2E8F0] dark:hover:bg-[#1A2D52] dark:hover:text-[#60A5FA]"
                >
                  <RefreshCw className="h-4 w-4" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setError(null);
                    onFileChange(null);
                  }}
                  title="Supprimer l'offre"
                  aria-label="Supprimer l'offre"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-white hover:text-red-600 dark:text-[#94A3B8] dark:hover:bg-[#1A2D52] dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
