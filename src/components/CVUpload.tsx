import { AlertCircle, FileText, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import { formatFileSize } from '../utils/storage.ts';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTS = ['.pdf', '.docx'];

function validateFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTS.some((ext) => lowerName.endsWith(ext));
  if (!hasValidExt) {
    return 'Format non pris en charge. Veuillez importer un fichier PDF ou DOCX.';
  }
  if (file.size === 0) {
    return 'Le fichier sélectionné est vide.';
  }
  if (file.size > MAX_BYTES) {
    return `Le fichier dépasse la taille maximale autorisée de 5 Mo (${formatFileSize(file.size)}).`;
  }
  return null;
}

interface CVUploadProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
}

export function CVUpload({ file, onFileChange, disabled }: CVUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelected = (selected: File | null) => {
    if (!selected) return;
    const validationError = validateFile(selected);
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
    const dropped = e.dataTransfer.files?.[0] ?? null;
    handleSelected(dropped);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] ?? null;
    handleSelected(picked);
    e.target.value = '';
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <label className="text-sm font-semibold text-[#172554] dark:text-white">
          <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#0EA5E9] align-middle text-xs font-bold text-white shadow-md shadow-[#2563EB]/35">1</span>Importer votre CV
        </label>
        <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          PDF ou DOCX · Max 5 Mo
        </span>
      </div>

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
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
            isDragging
              ? 'border-[#2563EB] bg-[#EFF6FF] dark:border-[#60A5FA] dark:bg-[#172B4D]'
              : 'border-[#BFDBFE] bg-[#F8FAFC] hover:border-[#2563EB]/70 hover:bg-[#EFF6FF]/60 dark:border-[#244169] dark:bg-[#0B1224] dark:hover:border-[#60A5FA]/70 dark:hover:bg-[#111E38]'
          } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#0EA5E9] text-white shadow-md shadow-[#2563EB]/35">
            <UploadCloud className="h-5 w-5" strokeWidth={1.9} />
          </span>
          <p className="mt-3 text-sm font-medium text-[#172554] dark:text-white">
            Glissez-déposez votre CV ici
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            ou{' '}
            <span className="font-semibold text-[#2563EB] underline underline-offset-2 dark:text-[#60A5FA]">
              parcourez vos fichiers
            </span>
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
              title="Remplacer le CV"
              aria-label="Remplacer le CV"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#172554] transition-colors hover:bg-white hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] disabled:opacity-50 dark:text-[#E2E8F0] dark:hover:bg-[#1A2D52] dark:hover:text-[#60A5FA]"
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
              title="Supprimer le CV"
              aria-label="Supprimer le CV"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-white hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50 dark:text-[#94A3B8] dark:hover:bg-[#1A2D52] dark:hover:text-red-400"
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
  );
}
