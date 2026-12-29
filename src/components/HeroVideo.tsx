import { useRef, useState } from 'react';
import { ArrowDownRight, Pause, Play, Search, Volume2, VolumeX } from 'lucide-react';

interface HeroVideoProps {
  onOpenSearch: () => void;
  totalGames: number;
}

export function HeroVideo({ onOpenSearch, totalGames }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  return (
    <section
      id="accueil"
      className="relative w-full min-h-[72vh] lg:min-h-[80vh] flex items-end overflow-hidden bg-[#08080A] border-b border-zinc-200 dark:border-white/[0.08]"
    >
      {/* Full-bleed user-provided presentation video */}
      <video
        ref={videoRef}
        src="/assets/aistudio/3b85645f-ec00-408e-93a2-97140571eedb_baa43fcb.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
      />

      {/* Measured dark contrast scrims for crisp WCAG AA legibility */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-[#08080A]/55 to-[#08080A]/35"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#08080A]/90 via-[#08080A]/35 to-transparent"
        aria-hidden="true"
      />

      {/* Video playback controls (top-right inside hero) */}
      <div className="absolute top-6 right-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Mettre la vidéo en pause' : 'Lire la vidéo'}
          className="h-10 w-10 inline-flex items-center justify-center rounded-lg bg-black/55 hover:bg-black/80 text-zinc-100 border border-white/15 backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
          className="h-10 w-10 inline-flex items-center justify-center rounded-lg bg-black/55 hover:bg-black/80 text-zinc-100 border border-white/15 backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Main editorial hero content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-14 pt-32">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-zinc-300 tracking-wide mb-4">
            PC & Téléphone · 100 % gratuit{totalGames > 0 ? ` · ${totalGames} titres sélectionnés` : ''}
          </p>

          <h1
            className="font-display font-bold text-white leading-[1.06] tracking-tight mb-5"
            style={{
              fontSize: 'clamp(2.35rem, 4.5vw, 4rem)',
              textWrap: 'balance',
            }}
          >
            Les meilleurs jeux gratuits sur PC et téléphone.
          </h1>

          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-xl mb-8">
            Téléchargez directement depuis les sources officielles sur Windows, macOS,
            Linux, Android et iOS. Comparez le classement, notez vos jeux et suivez
            l&apos;actualité gaming.
          </p>

          {/* Primary action + integrated quick search trigger */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <a
              href="#catalogue"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-zinc-100 text-zinc-950 font-semibold text-sm hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              Explorer le catalogue
              <ArrowDownRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center justify-between gap-6 px-4 py-3.5 rounded-xl bg-black/55 hover:bg-black/75 border border-white/15 backdrop-blur-md text-zinc-300 hover:text-white text-sm transition-colors sm:min-w-[290px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <Search className="w-4 h-4 text-zinc-400 shrink-0" />
                Recherche rapide d&apos;un jeu…
              </span>
              <kbd className="hidden sm:inline-block text-[11px] font-mono text-zinc-400 px-1.5 py-0.5 border border-white/15 rounded">
                Ctrl K
              </kbd>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
