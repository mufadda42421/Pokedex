import { useState } from 'react';
import { formatDexNumber } from '../utils/pokedex';

interface PokemonArtworkProps {
  src: string;
  alt: string;
  id: number;
  className?: string;
  accentColor?: string;
  loading?: 'lazy' | 'eager';
}

export function PokemonArtwork({
  src,
  alt,
  id,
  className = 'h-full w-full object-contain',
  accentColor = '#dc0a2d',
  loading = 'lazy',
}: PokemonArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-lg bg-slate-100 p-3 text-slate-500"
        role="img"
        aria-label={alt}
      >
        <svg viewBox="0 0 100 100" className="h-14 w-14 opacity-80" aria-hidden="true">
          <path d="M50 8 A42 42 0 0 1 92 50 L8 50 A42 42 0 0 1 50 8 Z" fill={accentColor} />
          <path d="M8 50 L92 50 A42 42 0 0 1 50 92 A42 42 0 0 1 8 50 Z" fill="#e2e8f0" />
          <circle cx="50" cy="50" r="42" fill="none" stroke="#1e293b" strokeWidth="5" />
          <line x1="8" y1="50" x2="92" y2="50" stroke="#1e293b" strokeWidth="5" />
          <circle cx="50" cy="50" r="13" fill="#ffffff" stroke="#1e293b" strokeWidth="5" />
        </svg>
        <span className="font-mono text-xs tabular-nums text-slate-500">
          {formatDexNumber(id)}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
