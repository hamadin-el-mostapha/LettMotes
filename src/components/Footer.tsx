export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#DBEAFE] bg-[#172554] text-[#CBD5E1] dark:border-[#1E3A5F] dark:bg-[#070C18]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div>
          <p className="text-sm font-semibold text-white">LettMotes</p>
          <p className="mt-0.5 text-xs text-[#93C5FD]">
            © {year} LettMotes. Tous droits réservés.
          </p>
        </div>

        <nav aria-label="Liens de pied de page" className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
          <a href="#accueil" className="transition-colors hover:text-white">
            Accueil
          </a>
          <a href="#workspace" className="transition-colors hover:text-white">
            Générateur
          </a>
          <a href="#a-propos" className="transition-colors hover:text-white">
            À propos
          </a>
          <a href="#faq" className="transition-colors hover:text-white">
            FAQ
          </a>
        </nav>
      </div>
    </footer>
  );
}
