import React, { useState } from 'react';
import { PosterTheme } from '../types';

interface PosterArtworkProps {
  title: string;
  originalTitle?: string;
  year?: number;
  posterUrl?: string;
  theme: PosterTheme;
  compact?: boolean;
  className?: string;
}

export const PosterArtwork: React.FC<PosterArtworkProps> = ({
  title,
  originalTitle,
  year,
  posterUrl,
  theme,
  compact = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (posterUrl && !imgFailed) {
    return (
      <img
        src={posterUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover ${className}`}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 75% 22%, ${theme.accent}33 0%, transparent 55%), linear-gradient(160deg, ${theme.bgFrom} 0%, ${theme.bgTo} 100%)`,
      }}
    >
      {/* Subtle geometric architectural motif */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 320"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        fill="none"
      >
        {theme.motif === 'planet' && (
          <>
            <circle cx="150" cy="110" r="64" stroke={theme.accent} strokeWidth="1.5" />
            <ellipse cx="150" cy="110" rx="108" ry="22" transform="rotate(-18 150 110)" stroke={theme.accent} strokeWidth="1.2" />
          </>
        )}
        {theme.motif === 'flame' && (
          <>
            <path d="M120 40C155 95 180 135 162 190C148 232 92 232 78 190C60 135 85 95 120 40Z" stroke={theme.accent} strokeWidth="1.5" />
            <circle cx="120" cy="170" r="42" stroke={theme.accent} strokeWidth="1" strokeDasharray="4 6" />
          </>
        )}
        {theme.motif === 'city' && (
          <>
            <rect x="28" y="130" width="38" height="170" stroke={theme.accent} strokeWidth="1.2" />
            <rect x="78" y="85" width="46" height="215" stroke={theme.accent} strokeWidth="1.5" />
            <rect x="136" y="110" width="42" height="190" stroke={theme.accent} strokeWidth="1.2" />
            <rect x="188" y="148" width="28" height="152" stroke={theme.accent} strokeWidth="1" />
          </>
        )}
        {theme.motif === 'wave' && (
          <>
            <path d="M0 190 Q60 150 120 190 T240 190" stroke={theme.accent} strokeWidth="1.5" />
            <path d="M0 218 Q60 178 120 218 T240 218" stroke={theme.accent} strokeWidth="1.2" />
            <path d="M0 246 Q60 206 120 246 T240 246" stroke={theme.accent} strokeWidth="1" />
          </>
        )}
        {theme.motif === 'crown' && (
          <>
            <circle cx="120" cy="140" r="58" stroke={theme.accent} strokeWidth="1.5" />
            <circle cx="120" cy="140" r="44" stroke={theme.accent} strokeWidth="1" strokeDasharray="6 4" />
          </>
        )}
        {theme.motif === 'shield' && (
          <path d="M120 55 L186 84 V156 C186 206 156 244 120 264 C84 244 54 206 54 156 V84 L120 55Z" stroke={theme.accent} strokeWidth="1.5" />
        )}
        {theme.motif === 'truck' && (
          <>
            <path d="M24 220 H216" stroke={theme.accent} strokeWidth="1.5" />
            <path d="M70 220 L110 120 H130 L170 220" stroke={theme.accent} strokeWidth="1.2" />
            <path d="M120 135 V215" stroke={theme.accent} strokeWidth="1" strokeDasharray="8 6" />
          </>
        )}
        {theme.motif === 'gear' && (
          <>
            <circle cx="120" cy="150" r="52" stroke={theme.accent} strokeWidth="1.5" />
            <circle cx="120" cy="150" r="22" stroke={theme.accent} strokeWidth="1.5" />
            <path d="M120 82 V102 M120 198 V218 M52 150 H72 M168 150 H188" stroke={theme.accent} strokeWidth="2" />
          </>
        )}
        {theme.motif === 'compass' && (
          <>
            <circle cx="120" cy="145" r="62" stroke={theme.accent} strokeWidth="1.2" />
            <path d="M120 72 L134 131 L193 145 L134 159 L120 218 L106 159 L47 145 L106 131 Z" stroke={theme.accent} strokeWidth="1.3" />
          </>
        )}
      </svg>

      {/* Top subtle accent rule */}
      <div className={compact ? 'p-2' : 'p-4'}>
        <div
          className="h-0.5 w-8 rounded-full"
          style={{ backgroundColor: theme.accent }}
        />
      </div>

      {/* Bottom typographic poster title */}
      <div
        className={`relative z-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent ${
          compact ? 'p-2 pt-4' : 'p-4 pt-10'
        }`}
      >
        {!compact && year && (
          <div className="mb-1 font-mono text-[11px] tracking-wider text-white/60 tabular-nums">
            {year}
          </div>
        )}
        <div
          className={`font-display font-bold leading-tight text-white ${
            compact ? 'text-[10px] line-clamp-2' : 'text-base sm:text-lg line-clamp-3'
          }`}
        >
          {title}
        </div>
        {!compact && originalTitle && originalTitle !== title && (
          <div className="mt-1 truncate text-[11px] text-white/55">
            {originalTitle}
          </div>
        )}
      </div>
    </div>
  );
};
