import { Moon, Sun } from 'lucide-react';

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#BFDBFE] bg-white/85 shadow-[0_8px_30px_-18px_rgba(37,99,235,0.5)] backdrop-blur-md dark:border-[#1E3A5F] dark:bg-[#0B1224]/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1 : Logo LettMotes */}
        <a
          href="#accueil"
          className="inline-flex shrink-0 items-center gap-2.5 text-lg font-bold tracking-tight text-[#172554] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 rounded-md dark:text-white dark:focus-visible:ring-offset-[#0B1224]"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0EA5E9] text-white shadow-md shadow-[#2563EB]/40"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <path d="M8 13h8" />
              <path d="M8 17h5" />
            </svg>
          </span>
          <span>LettMotes</span>
        </a>

        {/* Zone 2 : Navigation principale */}
        <nav aria-label="Navigation principale" className="hidden items-center gap-7 md:flex">
          <a
            href="#accueil"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-[#475569] transition-colors hover:text-[#2563EB] hover:underline hover:underline-offset-8 dark:text-[#CBD5E1] dark:hover:text-[#60A5FA]"
          >
            Accueil
          </a>
          <a
            href="#workspace"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-[#475569] transition-colors hover:text-[#2563EB] hover:underline hover:underline-offset-8 dark:text-[#CBD5E1] dark:hover:text-[#60A5FA]"
          >
            Générateur
          </a>
          <a
            href="#a-propos"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-[#475569] transition-colors hover:text-[#2563EB] hover:underline hover:underline-offset-8 dark:text-[#CBD5E1] dark:hover:text-[#60A5FA]"
          >
            À propos
          </a>
          <a
            href="#faq"
            className="shrink-0 whitespace-nowrap text-sm font-medium text-[#475569] transition-colors hover:text-[#2563EB] hover:underline hover:underline-offset-8 dark:text-[#CBD5E1] dark:hover:text-[#60A5FA]"
          >
            FAQ
          </a>
        </nav>

        {/* Zone 3 : Action thème clair / sombre */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
            title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF6FF] text-[#172554] transition-colors hover:border-[#2563EB]/40 hover:bg-[#DBEAFE]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:border-[#1E3A5F] dark:bg-[#111E38] dark:text-[#E2E8F0] dark:hover:bg-[#1A2D52]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4.5 w-4.5" strokeWidth={2} />
            ) : (
              <Moon className="h-4.5 w-4.5" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
