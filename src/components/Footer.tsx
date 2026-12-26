import { Github, Linkedin, Mail, Phone } from 'lucide-react';
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#DBEAFE] bg-[#172554] text-[#CBD5E1] dark:border-[#1E3A5F] dark:bg-[#070C18]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 text-center sm:grid-cols-2 sm:text-left lg:grid-cols-3">

          {/* Brand */}
          <div>
            <p className="text-lg font-bold text-white">LettMotes</p>
            <p className="mt-2 text-sm leading-relaxed text-[#93C5FD]">
              Créez une lettre de motivation professionnelle
              adaptée à votre profil grâce à l'intelligence artificielle.
            </p>
            <p className="mt-4 text-xs text-[#93C5FD]">
              © {year} LettMotes. Tous droits réservés.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-white">
              Navigation
            </h3>
            <nav aria-label="Liens de pied de page" className="flex flex-col gap-3 text-sm">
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

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-semibold text-white">
              Contact & Réseaux sociaux
            </h3>

            <div className="flex flex-col items-center gap-3 text-sm sm:items-start">
              <a href="tel:0775905579" className="inline-flex items-center gap-2.5 transition-colors hover:text-white">
                <Phone className="h-4 w-4 text-[#93C5FD]" strokeWidth={2} />
                0775905579
              </a>

              <a
                href="mailto:hamadinelmostapha@gmail.com"
                className="inline-flex items-center gap-2.5 break-all transition-colors hover:text-white"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#93C5FD]" strokeWidth={2} />
                hamadinelmostapha@gmail.com
              </a>

              <a
                href="https://github.com/hamadin-el-mostapha"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
              >
                <Github className="h-4 w-4 text-[#93C5FD]" strokeWidth={2} />
                GitHub — hamadin-el-mostapha
              </a>

              <a
                href="https://www.linkedin.com/in/hamadin-el-mostapha-b40749457"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
              >
                <Linkedin className="h-4 w-4 text-[#93C5FD]" strokeWidth={2} />
                LinkedIn — Hamadin El Mostapha
              </a>
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
}
