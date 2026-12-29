import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { GAMES, type GameItem } from './data/games';
import { GAMING_NEWS } from './data/news';
import { auth, googleProvider } from './lib/firebase';
import {
  fetchAllGameStats,
  fetchUserFavorites,
  recordDownloadClick,
  toggleUserFavorite,
} from './services/communityService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HeroVideo } from './components/HeroVideo';
import { CatalogSection } from './components/CatalogSection';
import { LeaderboardSection } from './components/LeaderboardSection';
import { NewsSection } from './components/NewsSection';
import { QuickSearchModal } from './components/QuickSearchModal';
import { GameDetailModal } from './components/GameDetailModal';
import { Footer } from './components/Footer';

const THEME_STORAGE_KEY = 'kuroplay-theme';

function KuroPlayApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light') return false;
      return true;
    } catch {
      return true;
    }
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);
  const [downloadBoosts, setDownloadBoosts] = useState<Record<string, number>>({});
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  // Sync Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDarkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage quota errors
    }
  }, [isDarkMode]);

  // Auth readiness listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Fetch public download counts once on mount
  useEffect(() => {
    let active = true;
    fetchAllGameStats()
      .then((stats) => {
        if (active) setDownloadBoosts(stats);
      })
      .catch(() => {
        // Non-blocking: baseline catalog remains visible even if offline
      });
    return () => {
      active = false;
    };
  }, []);

  // Load user's private favorites once signed in
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) {
      setFavoriteIds([]);
      return;
    }
    let active = true;
    fetchUserFavorites(uid)
      .then((ids) => {
        if (active) setFavoriteIds(ids);
      })
      .catch(() => {
        if (active) setFavoriteIds([]);
      });
    return () => {
      active = false;
    };
  }, [authReady, uid]);

  // Global keyboard shortcut for fast search (Ctrl/Cmd+K or '/')
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === '/' && !isTyping && !selectedGame) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedGame]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showNotice('Connexion réussie.');
    } catch {
      showNotice('Connexion annulée ou bloquée par le navigateur.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showNotice('Vous êtes déconnecté.');
    } catch {
      showNotice('Erreur lors de la déconnexion.');
    }
  };

  const handleToggleFavorite = async (gameId: string) => {
    if (!user) {
      showNotice('Connectez-vous pour enregistrer vos jeux favoris.');
      return;
    }
    const isFav = favoriteIds.includes(gameId);
    setFavoriteIds((prev) =>
      isFav ? prev.filter((id) => id !== gameId) : [...prev, gameId]
    );
    try {
      await toggleUserFavorite(user.uid, gameId, isFav);
    } catch {
      // Revert optimistic update on failure
      setFavoriteIds((prev) =>
        isFav ? [...prev, gameId] : prev.filter((id) => id !== gameId)
      );
      showNotice('Impossible de mettre à jour vos favoris.');
    }
  };

  const handleDownloadClick = (gameId: string, label?: string, direct?: boolean) => {
    setDownloadBoosts((prev) => ({
      ...prev,
      [gameId]: (prev[gameId] ?? 0) + 1,
    }));
    if (direct && label) {
      showNotice(`Téléchargement lancé : ${label}`);
    } else if (label) {
      showNotice(`Ouverture de la source officielle : ${label}`);
    }
    if (user?.emailVerified) {
      void recordDownloadClick(gameId)
        .then((updated) => {
          if (updated !== null) {
            setDownloadBoosts((prev) => ({ ...prev, [gameId]: updated }));
          }
        })
        .catch(() => {
          // Ignore non-blocking telemetry failure
        });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900 dark:bg-[#08080A] dark:text-zinc-100">
      <Navbar
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        <HeroVideo
          onOpenSearch={() => setSearchOpen(true)}
          totalGames={GAMES.length}
        />

        <CatalogSection
          games={GAMES}
          downloadBoosts={downloadBoosts}
          favoriteIds={favoriteIds}
          isSignedIn={Boolean(user)}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode((prev) => !prev)}
          onSelectGame={setSelectedGame}
          onToggleFavorite={handleToggleFavorite}
        />

        <LeaderboardSection
          games={GAMES}
          downloadBoosts={downloadBoosts}
          onSelectGame={setSelectedGame}
        />

        <NewsSection
          articles={GAMING_NEWS}
          games={GAMES}
          onSelectGame={setSelectedGame}
        />
      </main>

      <Footer />

      <QuickSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        games={GAMES}
        onSelectGame={setSelectedGame}
        downloadBoosts={downloadBoosts}
      />

      <GameDetailModal
        game={selectedGame}
        onClose={() => setSelectedGame(null)}
        user={user}
        onSignIn={handleSignIn}
        downloadBoost={selectedGame ? downloadBoosts[selectedGame.id] ?? 0 : 0}
        onDownloadClick={handleDownloadClick}
        isFavorite={selectedGame ? favoriteIds.includes(selectedGame.id) : false}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Quiet bottom feedback toast */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-medium shadow-xl whitespace-nowrap"
        >
          {notice}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <KuroPlayApp />
    </ErrorBoundary>
  );
}
