import { useState } from 'react';
import type { GameItem } from '../data/games';

interface GameCoverArtProps {
  game: GameItem;
  className?: string;
}

/**
 * Displays each game's official publisher artwork with a resilient
 * monochrome SVG fallback if an external CDN cannot be reached.
 */
export function GameCoverArt({ game, className = '' }: GameCoverArtProps) {
  const accent = game.accentHex;
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(game.coverImage) && !imgFailed;

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#0D0D11] select-none ${className}`}
      aria-label={`Illustration de ${game.title}`}
    >
      {showImage ? (
        <>
          <img
            src={game.coverImage}
            alt={game.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`absolute inset-0 w-full h-full object-cover ${
              game.coverPosition === 'top' ? 'object-top' : 'object-center'
            } transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-[#08080A]/30 to-[#08080A]/25"
            aria-hidden="true"
          />
        </>
      ) : (
        <svg
          viewBox="0 0 400 260"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`glow-${game.id}`} cx="72%" cy="30%" r="65%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
              <stop offset="55%" stopColor={accent} stopOpacity="0.06" />
              <stop offset="100%" stopColor="#08080A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`bg-${game.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#141418" />
              <stop offset="60%" stopColor="#0C0C0F" />
              <stop offset="100%" stopColor="#070709" />
            </linearGradient>
          </defs>

          <rect width="400" height="260" fill={`url(#bg-${game.id})`} />
          <rect width="400" height="260" fill={`url(#glow-${game.id})`} />

          {/* Subtle editorial diagonal hairlines */}
          <line x1="0" y1="210" x2="400" y2="90" stroke="#ffffff" strokeOpacity="0.04" strokeWidth="1" />
          <line x1="110" y1="0" x2="310" y2="260" stroke="#ffffff" strokeOpacity="0.03" strokeWidth="1" />

          {renderVariant(game.coverVariant, accent)}

          {/* Cinematic dark bottom fade */}
          <linearGradient id={`fade-${game.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="35%" stopColor="#08080A" stopOpacity="0" />
            <stop offset="100%" stopColor="#08080A" stopOpacity="0.88" />
          </linearGradient>
          <rect width="400" height="260" fill={`url(#fade-${game.id})`} />
        </svg>
      )}

      {/* Quiet studio kicker in bottom-left */}
      <div className="relative z-10 h-full flex flex-col justify-between p-4">
        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-200/90 drop-shadow">
          <span>{game.releaseYear}</span>
          <span>
            {game.platform === 'Mobile'
              ? 'Téléphone'
              : game.platform === 'PC & Mobile'
              ? 'PC & Téléphone'
              : 'PC'}
          </span>
        </div>
        <div>
          <p className="font-display text-xl font-bold tracking-tight text-white leading-tight">
            {game.title}
          </p>
          <p className="text-[11px] text-zinc-300/80 mt-0.5">{game.studio}</p>
        </div>
      </div>
    </div>
  );
}

function renderVariant(variant: GameItem['coverVariant'], accent: string) {
  switch (variant) {
    case 'wuthering-waves':
      return (
        <g>
          <circle cx="290" cy="88" r="56" fill="none" stroke="#F4F4F5" strokeOpacity="0.22" strokeWidth="1.5" />
          <circle cx="290" cy="88" r="42" fill={accent} fillOpacity="0.22" />
          <path d="M-10 220 Q120 130 220 165 T420 110 L420 260 L-10 260 Z" fill="#18181D" />
          <path d="M190 215 L292 48 L302 52 L212 222 Z" fill="#F4F4F5" fillOpacity="0.82" />
          <path d="M165 190 Q270 110 385 60" fill="none" stroke={accent} strokeWidth="2.5" strokeOpacity="0.8" />
        </g>
      );
    case 'valorant':
      return (
        <g>
          <polygon points="90,45 195,180 155,180 65,65" fill="#F4F4F5" fillOpacity="0.85" />
          <polygon points="315,45 225,160 265,160 340,65" fill={accent} fillOpacity="0.85" />
          <line x1="25" y1="205" x2="375" y2="205" stroke={accent} strokeOpacity="0.35" strokeWidth="1" />
          <circle cx="275" cy="95" r="34" fill="none" stroke="#F4F4F5" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="6 6" />
          <rect x="272" y="54" width="2" height="14" fill="#F4F4F5" fillOpacity="0.3" />
        </g>
      );
    case 'genshin-impact':
      return (
        <g>
          <circle cx="295" cy="82" r="46" fill={accent} fillOpacity="0.18" />
          <path d="M295 28 L307 70 L349 82 L307 94 L295 136 L283 94 L241 82 L283 70 Z" fill="#F4F4F5" fillOpacity="0.82" />
          <path d="M0 200 L85 138 L155 182 L245 120 L330 165 L400 130 L400 260 L0 260 Z" fill="#16161C" />
          <path d="M0 220 L120 175 L230 212 L400 155 L400 260 L0 260 Z" fill="#0B0B0E" />
        </g>
      );
    case 'counter-strike-2':
      return (
        <g>
          <rect x="210" y="34" width="150" height="150" fill="none" stroke={accent} strokeOpacity="0.25" strokeWidth="1" />
          <circle cx="285" cy="109" r="48" fill="none" stroke="#F4F4F5" strokeOpacity="0.25" strokeWidth="1.5" />
          <circle cx="285" cy="109" r="6" fill={accent} />
          <line x1="220" y1="109" x2="265" y2="109" stroke="#F4F4F5" strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="305" y1="109" x2="350" y2="109" stroke="#F4F4F5" strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="285" y1="45" x2="285" y2="88" stroke="#F4F4F5" strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="285" y1="130" x2="285" y2="173" stroke="#F4F4F5" strokeOpacity="0.55" strokeWidth="1.5" />
          <polygon points="0,260 150,145 215,260" fill="#18181E" />
        </g>
      );
    case 'honkai-star-rail':
      return (
        <g>
          <ellipse cx="265" cy="108" rx="115" ry="26" transform="rotate(-18 265 108)" fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="1.5" />
          <circle cx="265" cy="108" r="38" fill="#1A1A22" stroke="#F4F4F5" strokeOpacity="0.35" strokeWidth="1.5" />
          <circle cx="250" cy="96" r="14" fill={accent} fillOpacity="0.28" />
          <circle cx="115" cy="68" r="2" fill="#F4F4F5" fillOpacity="0.7" />
          <circle cx="80" cy="130" r="1.5" fill="#F4F4F5" fillOpacity="0.45" />
          <circle cx="355" cy="52" r="2" fill={accent} fillOpacity="0.9" />
          <path d="M0 198 L400 92" stroke="#F4F4F5" strokeOpacity="0.22" strokeWidth="2" />
        </g>
      );
    case 'warframe':
      return (
        <g>
          <path d="M235 40 C310 55 345 120 315 190 C285 160 250 115 235 40 Z" fill="#F4F4F5" fillOpacity="0.14" stroke="#F4F4F5" strokeOpacity="0.35" strokeWidth="1.5" />
          <path d="M295 40 C220 55 185 120 215 190 C245 160 280 115 295 40 Z" fill="#F4F4F5" fillOpacity="0.08" stroke={accent} strokeOpacity="0.55" strokeWidth="1.5" />
          <circle cx="265" cy="112" r="18" fill="none" stroke="#F4F4F5" strokeOpacity="0.6" strokeWidth="2" />
          <line x1="60" y1="220" x2="360" y2="55" stroke="#F4F4F5" strokeOpacity="0.12" strokeWidth="1" />
        </g>
      );
    case 'league-of-legends':
      return (
        <g>
          <polygon points="275,38 310,120 275,205 240,120" fill="none" stroke={accent} strokeOpacity="0.7" strokeWidth="2" />
          <polygon points="275,62 296,120 275,180 254,120" fill={accent} fillOpacity="0.2" />
          <path d="M20 205 L110 155 L205 185 L275 110 L355 165 L400 140 L400 260 L0 260 Z" fill="#141418" />
          <circle cx="275" cy="120" r="64" fill="none" stroke="#F4F4F5" strokeOpacity="0.12" strokeWidth="1" />
        </g>
      );
    case 'apex-legends':
      return (
        <g>
          <polygon points="270,35 360,205 322,205 270,104 218,205 180,205" fill={accent} fillOpacity="0.72" />
          <polygon points="270,125 298,180 242,180" fill="#F4F4F5" fillOpacity="0.88" />
          <path d="M0 175 L155 115 L230 190 L0 245 Z" fill="#17171C" />
        </g>
      );
    case 'cod-warzone-mobile':
      return (
        <g>
          <circle cx="290" cy="110" r="78" fill="none" stroke={accent} strokeOpacity="0.28" strokeWidth="1" />
          <circle cx="290" cy="110" r="52" fill="none" stroke={accent} strokeOpacity="0.4" strokeWidth="1" />
          <circle cx="290" cy="110" r="26" fill={accent} fillOpacity="0.18" />
          <path d="M290 110 L368 82" stroke={accent} strokeOpacity="0.85" strokeWidth="2" />
          <circle cx="322" cy="96" r="4" fill="#F4F4F5" />
          <rect x="0" y="190" width="400" height="70" fill="#121216" />
        </g>
      );
    case 'brawl-stars':
      return (
        <g>
          <polygon
            points="285,38 304,88 356,92 315,126 328,178 285,150 242,178 255,126 214,92 266,88"
            fill={accent}
            fillOpacity="0.26"
            stroke={accent}
            strokeOpacity="0.8"
            strokeWidth="2"
          />
          <circle cx="285" cy="116" r="14" fill="#0B0B0F" stroke="#F4F4F5" strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="120" cy="110" r="55" fill="#F4F4F5" fillOpacity="0.04" />
        </g>
      );
    case 'mindustry':
      return (
        <g>
          <rect x="210" y="55" width="38" height="38" fill="none" stroke="#F4F4F5" strokeOpacity="0.22" strokeWidth="1.5" />
          <rect x="256" y="55" width="38" height="38" fill={accent} fillOpacity="0.25" stroke={accent} strokeOpacity="0.7" strokeWidth="1.5" />
          <rect x="302" y="55" width="38" height="38" fill="none" stroke="#F4F4F5" strokeOpacity="0.22" strokeWidth="1.5" />
          <rect x="256" y="101" width="38" height="38" fill="none" stroke="#F4F4F5" strokeOpacity="0.45" strokeWidth="1.5" />
          <rect x="210" y="101" width="38" height="38" fill="#F4F4F5" fillOpacity="0.08" />
          <rect x="302" y="101" width="38" height="38" fill={accent} fillOpacity="0.14" />
          <path d="M120 120 H210 M275 139 V195 H360" fill="none" stroke={accent} strokeOpacity="0.7" strokeWidth="2" strokeDasharray="6 4" />
        </g>
      );
    case 'zero-ad':
      return (
        <g>
          <rect x="215" y="135" width="14" height="72" fill="#F4F4F5" fillOpacity="0.28" />
          <rect x="247" y="118" width="14" height="89" fill="#F4F4F5" fillOpacity="0.38" />
          <rect x="279" y="118" width="14" height="89" fill="#F4F4F5" fillOpacity="0.38" />
          <rect x="311" y="135" width="14" height="72" fill="#F4F4F5" fillOpacity="0.28" />
          <polygon points="200,118 270,74 340,118" fill="none" stroke={accent} strokeOpacity="0.75" strokeWidth="2" />
          <circle cx="270" cy="60" r="18" fill={accent} fillOpacity="0.22" />
          <rect x="195" y="207" width="150" height="8" fill="#F4F4F5" fillOpacity="0.22" />
        </g>
      );
  }
}
