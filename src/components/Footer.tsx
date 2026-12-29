export function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#08080A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
            KuroPlay
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Portail de jeux gratuits PC et téléphone · Liens officiels vérifiés.
          </p>
        </div>

        <nav
          aria-label="Liens de pied de page"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-600 dark:text-zinc-400"
        >
          <a href="#accueil" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
            Accueil
          </a>
          <a href="#catalogue" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
            Catalogue
          </a>
          <a href="#classement" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
            Classement
          </a>
          <a href="#actualites" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
            Actualités
          </a>
        </nav>

        <p className="text-xs text-zinc-500">
          © {new Date().getFullYear()} KuroPlay
        </p>
      </div>
    </footer>
  );
}
