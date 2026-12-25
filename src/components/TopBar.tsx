import { Shuffle } from 'lucide-react';
import type { ActiveView } from '../types/pokemon';

interface TopBarProps {
  activeView: ActiveView;
  favoriteCount: number;
  onNavigate: (view: ActiveView) => void;
  onRandom: () => void;
}

const NAV_ITEMS: { id: ActiveView; label: string }[] = [
  { id: 'catalog', label: 'Catalog' },
  { id: 'types', label: 'Types' },
  { id: 'compare', label: 'Compare' },
  { id: 'favorites', label: 'Favorites' },
];

export function TopBar({ activeView, favoriteCount, onNavigate, onRandom }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#99071f] bg-[#dc0a2d] text-white shadow-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Single-line brand wordmark with static hardware optical lens */}
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md py-1 text-left focus-visible:outline-white"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white/90 bg-gradient-to-br from-[#38bdf8] via-[#0284c7] to-[#075985] shadow-inner"
          >
            <span className="h-2.5 w-2.5 -translate-x-0.5 -translate-y-0.5 rounded-full bg-white/80" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-white">
            Pokédex
          </span>
        </button>

        {/* Zone 2: Clean single-line nav links (desktop) */}
        <nav aria-label="Primary" className="hidden items-center gap-6 sm:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.id || (item.id === 'catalog' && activeView === 'detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative shrink-0 whitespace-nowrap rounded-md px-1 py-2 text-sm font-medium transition-colors focus-visible:outline-white ${
                  isActive
                    ? 'text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {item.label}
                {item.id === 'favorites' && favoriteCount > 0 ? (
                  <span className="ml-1.5 font-mono text-xs tabular-nums text-white/85">
                    {favoriteCount}
                  </span>
                ) : null}
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0.5 h-0.5 rounded-full bg-white"
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onRandom}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#99071f] shadow-sm transition-transform hover:bg-[#fef2f2] active:scale-[0.98] focus-visible:outline-white"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            <span>Random</span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row (<640px) — keeps total sticky height ~11% */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-white/15 bg-[#b90825] px-2 sm:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive =
            activeView === item.id || (item.id === 'catalog' && activeView === 'detail');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative shrink-0 whitespace-nowrap px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-white ${
                isActive ? 'text-white' : 'text-white/75 hover:text-white'
              }`}
            >
              {item.label}
              {item.id === 'favorites' && favoriteCount > 0 ? (
                <span className="ml-1 font-mono text-[11px] tabular-nums text-white/90">
                  {favoriteCount}
                </span>
              ) : null}
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-0.5 bg-white"
                />
              ) : null}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
