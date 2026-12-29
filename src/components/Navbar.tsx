import { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import type { User } from 'firebase/auth';

interface NavbarProps {
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_LINKS = [
  { label: 'Accueil', href: '#accueil' },
  { label: 'Catalogue', href: '#catalogue' },
  { label: 'Classement', href: '#classement' },
  { label: 'Actualités', href: '#actualites' },
];

export function Navbar({
  user,
  authLoading,
  onSignIn,
  onSignOut,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/85 dark:bg-[#08080A]/80 backdrop-blur-md border-b border-zinc-200 dark:border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#accueil"
          className="font-display text-xl font-bold tracking-tight text-zinc-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-sm"
        >
          KuroPlay
        </a>

        {/* Zone 2: 4 clean single-line text links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-600 dark:text-zinc-300"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-8 hover:underline decoration-rose-500/80"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center shrink-0">
          {authLoading ? (
            <div className="h-9 w-28 rounded-lg bg-zinc-200 dark:bg-white/10 animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-3">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Profil'}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover border border-zinc-300 dark:border-white/20"
                />
              ) : null}
              <span className="text-sm font-medium text-zinc-800 dark:text-zinc-100 max-w-[120px] truncate whitespace-nowrap">
                {user.displayName?.split(' ')[0] || 'Compte'}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                title="Se déconnecter"
                className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors"
                aria-label="Se déconnecter"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              Connexion
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          className="md:hidden p-2 rounded-lg text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors shrink-0"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0B0B0E] px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-sm font-medium rounded-lg text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-2 border-t border-zinc-200 dark:border-white/[0.08]">
            {user ? (
              <div className="flex items-center justify-between px-3 py-1">
                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-100 truncate">
                  {user.displayName || 'Joueur connecté'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    setMobileOpen(false);
                  }}
                  className="text-xs font-medium text-rose-500 hover:text-rose-400 whitespace-nowrap"
                >
                  Déconnexion
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onSignIn();
                  setMobileOpen(false);
                }}
                className="w-full py-2.5 text-sm font-semibold rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
              >
                Connexion
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
