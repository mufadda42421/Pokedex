import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  ALL_TYPES,
  GENERATIONS,
  SEED_POKEMON_LIST,
  TOTAL_POKEMON,
  TYPE_COLORS,
} from './data/pokemonConstants';
import { CompareView } from './components/CompareView';
import { FavoritesView } from './components/FavoritesView';
import { PokemonCard } from './components/PokemonCard';
import { PokemonDetailView } from './components/PokemonDetailView';
import { TopBar } from './components/TopBar';
import { TypesView } from './components/TypesView';
import {
  fetchAllPokemonCatalog,
  fetchPokemonDetail,
  fetchPokemonIdsByType,
} from './services/pokeapi';
import { playSelectSound } from './services/soundFx';
import type {
  ActiveView,
  PokemonDetail,
  PokemonListItem,
  PokemonTypeName,
  SortOption,
} from './types/pokemon';
import { filterAndSortPokemon } from './utils/pokedex';

const STORAGE_FAVS = 'pokedex3d_favorites_v1';
const STORAGE_CAUGHT = 'pokedex3d_caught_v1';
const PAGE_SIZE = 48;

function readIdSet(key: string): Set<number> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((n) => typeof n === 'number' && n >= 1));
  } catch {
    return new Set();
  }
}

export default function App() {
  const [catalog, setCatalog] = useState<PokemonListItem[]>(SEED_POKEMON_LIST);
  const [catalogLoaded, setCatalogLoaded] = useState(false);

  const [activeView, setActiveView] = useState<ActiveView>('catalog');
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGen, setSelectedGen] = useState<number>(0);
  const [selectedType, setSelectedType] = useState<PokemonTypeName | 'all'>('all');
  const [typeMemberSet, setTypeMemberSet] = useState<Set<number> | null>(null);
  const [typeFilterLoading, setTypeFilterLoading] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('id-asc');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Compare state
  const [compareLeft, setCompareLeft] = useState(6);
  const [compareRight, setCompareRight] = useState(9);

  // Local collection (zero sign-up)
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(() => readIdSet(STORAGE_FAVS));
  const [caughtIds, setCaughtIds] = useState<Set<number>>(() => readIdSet(STORAGE_CAUGHT));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVS, JSON.stringify([...favoriteIds]));
    } catch {
      // Ignore quota errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CAUGHT, JSON.stringify([...caughtIds]));
    } catch {
      // Ignore quota errors
    }
  }, [caughtIds]);

  // Fetch complete 1,025 Pokémon catalog on mount
  useEffect(() => {
    let cancelled = false;
    fetchAllPokemonCatalog().then((items) => {
      if (!cancelled) {
        setCatalog(items);
        setCatalogLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load type member IDs when filtering by type
  useEffect(() => {
    if (selectedType === 'all') {
      setTypeMemberSet(null);
      setTypeFilterLoading(false);
      return;
    }
    let cancelled = false;
    setTypeFilterLoading(true);
    fetchPokemonIdsByType(selectedType).then((ids) => {
      if (!cancelled) {
        setTypeMemberSet(ids);
        setTypeFilterLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedType]);

  // Reset pagination slice when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, selectedGen, selectedType, sortOption]);

  const openPokemon = useCallback(async (idOrName: number | string) => {
    playSelectSound();
    setActiveView('detail');
    setDetailLoading(true);
    setDetailError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const detail = await fetchPokemonDetail(idOrName);
      setSelectedPokemon(detail);
      setDetailLoading(false);
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#pokemon/${detail.name}`);
      }
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Unable to reach PokéAPI.');
      setDetailLoading(false);
    }
  }, []);

  // Handle initial deep-link hash & browser back/forward
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash.startsWith('pokemon/')) {
        const slug = hash.slice('pokemon/'.length);
        if (slug) openPokemon(slug);
      } else if (hash === 'types' || hash === 'compare' || hash === 'favorites') {
        setActiveView(hash);
      } else {
        setActiveView('catalog');
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [openPokemon]);

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    if (view !== 'detail') {
      window.history.replaceState(null, '', view === 'catalog' ? '#' : `#${view}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRandom = () => {
    const id = Math.floor(Math.random() * TOTAL_POKEMON) + 1;
    openPokemon(id);
  };

  const handleToggleFavorite = (id: number) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleCaught = (id: number) => {
    setCaughtIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleClearCollection = () => {
    setFavoriteIds(new Set());
    setCaughtIds(new Set());
  };

  const handleFilterByType = (type: PokemonTypeName) => {
    setSelectedType(type);
    setSelectedGen(0);
    setActiveView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompare = (id: number) => {
    setCompareLeft(id);
    setCompareRight(id === 25 ? 6 : 25);
    setActiveView('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredList = useMemo(() => {
    return filterAndSortPokemon(catalog, {
      query: searchQuery,
      generation: selectedGen,
      typeFilter: selectedType,
      typeMemberSet,
      sort: sortOption,
    });
  }, [catalog, searchQuery, selectedGen, selectedType, typeMemberSet, sortOption]);

  const displayedList = useMemo(
    () => filteredList.slice(0, visibleCount),
    [filteredList, visibleCount],
  );

  const hasFilters = Boolean(searchQuery.trim() || selectedGen !== 0 || selectedType !== 'all');

  return (
    <div className="min-h-screen bg-[#f3f4f6] text-slate-900">
      <TopBar
        activeView={activeView}
        favoriteCount={favoriteIds.size}
        onNavigate={handleNavigate}
        onRandom={handleRandom}
      />

      {activeView === 'catalog' ? (
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
          {/* Compact Hero + Instant Search Bar */}
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
                  Every Pokémon, with Scarlet &amp; Violet sprites
                </h1>
                <p className="mt-2 text-sm text-slate-600 sm:text-base">
                  Search all {catalogLoaded ? catalog.length.toLocaleString() : TOTAL_POKEMON.toLocaleString()} Pokémon from Kanto to Paldea. Tap any entry for stats, evolutions, moves, and official interactive Scarlet &amp; Violet sprites you can poke, wiggle, flip, and switch to shiny — completely free with no sign-up.
                </p>
              </div>

              <div className="relative w-full lg:w-96">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name or #0025..."
                  aria-label="Search Pokémon by name or number"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-9 text-sm font-medium text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[#dc0a2d] focus:bg-white focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>

            {/* Generation & Type Controls */}
            <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap items-center gap-1">
                {GENERATIONS.map((gen) => {
                  const active = selectedGen === gen.id;
                  return (
                    <button
                      key={gen.id}
                      type="button"
                      onClick={() => setSelectedGen(gen.id)}
                      className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#dc0a2d] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                      }`}
                    >
                      {gen.shortLabel}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Filter by type"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value as PokemonTypeName | 'all')}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
                  >
                    <option value="all">All Types</option>
                    {ALL_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {TYPE_COLORS[t].label}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Sort Pokémon"
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value as SortOption)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
                  >
                    <option value="id-asc">Number (Low → High)</option>
                    <option value="id-desc">Number (High → Low)</option>
                    <option value="name-asc">Name (A → Z)</option>
                    <option value="name-desc">Name (Z → A)</option>
                  </select>

                  {hasFilters ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedGen(0);
                        setSelectedType('all');
                      }}
                      className="text-xs font-medium text-[#dc0a2d] hover:underline"
                    >
                      Reset filters
                    </button>
                  ) : null}
                </div>

                <div className="font-mono text-xs tabular-nums text-slate-500">
                  {typeFilterLoading
                    ? 'Filtering...'
                    : `${filteredList.length.toLocaleString()} Pokémon`}
                </div>
              </div>
            </div>
          </section>

          {/* Catalog Grid */}
          {displayedList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                No matching Pokémon
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Try another name, National Dex number, or clear your active filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGen(0);
                  setSelectedType('all');
                }}
                className="mt-5 rounded-lg bg-[#dc0a2d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b90825]"
              >
                Show All Pokémon
              </button>
            </div>
          ) : (
            <>
              <div
                data-testid="pokemon-catalog-grid"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6"
              >
                {displayedList.map((pokemon) => (
                  <PokemonCard
                    key={pokemon.id}
                    pokemon={pokemon}
                    isFavorite={favoriteIds.has(pokemon.id)}
                    isCaught={caughtIds.has(pokemon.id)}
                    onSelect={(id) => openPokemon(id)}
                    onToggleFavorite={handleToggleFavorite}
                    onToggleCaught={handleToggleCaught}
                  />
                ))}
              </div>

              {visibleCount < filteredList.length ? (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-50"
                  >
                    Load more ({filteredList.length - visibleCount} remaining)
                  </button>
                </div>
              ) : null}
            </>
          )}
        </main>
      ) : null}

      {activeView === 'detail' ? (
        <PokemonDetailView
          pokemon={selectedPokemon}
          loading={detailLoading}
          error={detailError}
          isFavorite={selectedPokemon ? favoriteIds.has(selectedPokemon.speciesId) : false}
          isCaught={selectedPokemon ? caughtIds.has(selectedPokemon.speciesId) : false}
          onBack={() => handleNavigate('catalog')}
          onSelectPokemon={openPokemon}
          onToggleFavorite={handleToggleFavorite}
          onToggleCaught={handleToggleCaught}
          onCompare={handleCompare}
          onFilterByType={handleFilterByType}
        />
      ) : null}

      {activeView === 'types' ? <TypesView onBrowseType={handleFilterByType} /> : null}

      {activeView === 'compare' ? (
        <CompareView
          catalog={catalog}
          initialLeftId={compareLeft}
          initialRightId={compareRight}
          onInspect={(id) => openPokemon(id)}
        />
      ) : null}

      {activeView === 'favorites' ? (
        <FavoritesView
          catalog={catalog}
          favoriteIds={favoriteIds}
          caughtIds={caughtIds}
          onSelect={(id) => openPokemon(id)}
          onToggleFavorite={handleToggleFavorite}
          onToggleCaught={handleToggleCaught}
          onClearAll={handleClearCollection}
          onBrowseCatalog={() => handleNavigate('catalog')}
        />
      ) : null}
    </div>
  );
}
