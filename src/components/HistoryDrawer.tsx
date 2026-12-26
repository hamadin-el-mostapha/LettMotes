import { Clock, Trash2, X } from 'lucide-react';
import type { SavedLetterEntry } from '../types/letter.ts';
import { formatShortDate } from '../utils/storage.ts';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entries: SavedLetterEntry[];
  activeId: string | null;
  onSelect: (entry: SavedLetterEntry) => void;
  onDelete: (id: string) => void;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  entries,
  activeId,
  onSelect,
  onDelete,
}: HistoryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#172554]/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Historique de vos lettres"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#BFDBFE] bg-gradient-to-b from-white to-[#EFF6FF] shadow-2xl dark:border-[#1E3A5F] dark:bg-[#0D172E]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DBEAFE] px-5 py-4 dark:border-[#1E3A5F]">
          <div className="flex items-center gap-2 text-base font-bold text-[#172554] dark:text-white">
            <Clock className="h-4.5 w-4.5 text-[#2563EB] dark:text-[#60A5FA]" />
            <span>Lettres enregistrées</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer l'historique"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#172554] dark:text-[#94A3B8] dark:hover:bg-[#172B4D] dark:hover:text-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {entries.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-[#172554] dark:text-white">
                Aucune lettre enregistrée
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                Les lettres que vous générez sont conservées localement dans votre navigateur pour vous permettre d&apos;y revenir facilement. Aucun CV n&apos;est sauvegardé.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EFF6FF] dark:divide-[#1E3A5F]">
              {entries.map((entry) => {
                const isActive = entry.id === activeId;
                return (
                  <li key={entry.id} className="py-3 first:pt-0">
                    <div
                      className={`flex items-start justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                        isActive
                          ? 'bg-[#EFF6FF] dark:bg-[#172B4D]'
                          : 'hover:bg-[#F8FAFC] dark:hover:bg-[#111E38]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(entry);
                          onClose();
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-sm font-semibold text-[#172554] dark:text-white">
                          {entry.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#64748B] tabular-nums dark:text-[#94A3B8]">
                          {entry.companyName} · {formatShortDate(entry.createdAt)}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(entry.id)}
                        aria-label={`Supprimer ${entry.title}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-white hover:text-red-600 dark:text-[#94A3B8] dark:hover:bg-[#0D172E] dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-[#DBEAFE] px-5 py-3 text-[11px] text-[#64748B] dark:border-[#1E3A5F] dark:text-[#94A3B8]">
          Stockage local uniquement sur cet appareil. Vos CV importés ne sont jamais conservés.
        </div>
      </div>
    </div>
  );
}
