import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { TOTAL_POKEMON } from '../data/pokemonConstants';
import type { PokemonListItem } from '../types/pokemon';
import { PokemonCard } from './PokemonCard';

interface FavoritesViewProps {
  catalog: PokemonListItem[];
  favoriteIds: Set<number>;
  caughtIds: Set<number>;
  onSelect: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCaught: (id: number) => void;
  onClearAll: () => void;
  onBrowseCatalog: () => void;
}

export function FavoritesView({
  catalog,
  favoriteIds,
  caughtIds,
  onSelect,
  onToggleFavorite,
  onToggleCaught,
  onClearAll,
  onBrowseCatalog,
}: FavoritesViewProps) {
  const [filter, setFilter] = useState<'favorites' | 'caught'>('favorites');
  const activeSet = filter === 'favorites' ? favoriteIds : caughtIds;
  const items = catalog.filter((p) => activeSet.has(p.id));
  const caughtPct = ((caughtIds.size / TOTAL_POKEMON) * 100).toFixed(1);

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Your Collection
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Saved locally in this browser — no sign-up or account needed.
          </p>
        </div>

        {(favoriteIds.size > 0 || caughtIds.size > 0) ? (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear List</span>
          </button>
        ) : null}
      </div>

      {/* Caught Progress Strip */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-slate-900">National Dex Progress</span>
          <span className="font-mono tabular-nums text-slate-600">
            {caughtIds.size} / {TOTAL_POKEMON} caught ({caughtPct}%)
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#dc0a2d] transition-all duration-300"
            style={{ width: `${Math.min(100, (caughtIds.size / TOTAL_POKEMON) * 100)}%` }}
          />
        </div>
      </div>

      {/* Toggle Tabs */}
      <div className="mb-6 inline-flex items-center gap-1 rounded-lg bg-slate-200/80 p-1">
        <button
          type="button"
          onClick={() => setFilter('favorites')}
          className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
            filter === 'favorites' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Favorites ({favoriteIds.size})
        </button>
        <button
          type="button"
          onClick={() => setFilter('caught')}
          className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
            filter === 'caught' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Caught ({caughtIds.size})
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            No {filter === 'favorites' ? 'favorite' : 'caught'} Pokémon yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Tap the {filter === 'favorites' ? 'heart' : 'check'} button on any Pokémon card to track it here.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-5 rounded-lg bg-[#dc0a2d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b90825]"
          >
            Browse Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {items.map((p) => (
            <PokemonCard
              key={p.id}
              pokemon={p}
              isFavorite={favoriteIds.has(p.id)}
              isCaught={caughtIds.has(p.id)}
              onSelect={onSelect}
              onToggleFavorite={onToggleFavorite}
              onToggleCaught={onToggleCaught}
            />
          ))}
        </div>
      )}
    </main>
  );
}
