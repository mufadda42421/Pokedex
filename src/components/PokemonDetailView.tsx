import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GitCompare,
  Heart,
  Search,
  Volume2,
} from 'lucide-react';
import { TOTAL_POKEMON, TYPE_COLORS } from '../data/pokemonConstants';
import { playPokemonCry } from '../services/pokeapi';
import { playWiggleSound } from '../services/soundFx';
import type { PokemonDetail, PokemonMoveEntry, PokemonTypeName } from '../types/pokemon';
import {
  calcStatAtLevel,
  calculateBaseStatTotal,
  computeTypeDefenses,
  formatDexNumber,
  formatHeight,
  formatName,
  formatWeight,
  getArtworkUrl,
  getStatBarColor,
} from '../utils/pokedex';
import { PokemonSpriteStage } from './PokemonSpriteStage';
import { PokemonArtwork } from './PokemonArtwork';

interface PokemonDetailViewProps {
  pokemon: PokemonDetail | null;
  loading: boolean;
  error: string | null;
  isFavorite: boolean;
  isCaught: boolean;
  onBack: () => void;
  onSelectPokemon: (idOrName: number | string) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCaught: (id: number) => void;
  onCompare: (id: number) => void;
  onFilterByType: (type: PokemonTypeName) => void;
}

type DetailTab = 'overview' | 'stats' | 'evolution' | 'moves' | 'sprites';

const TABS: { id: DetailTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'stats', label: 'Stats & Matchups' },
  { id: 'evolution', label: 'Evolution' },
  { id: 'moves', label: 'Moves' },
  { id: 'sprites', label: 'Sprites' },
];

export function PokemonDetailView({
  pokemon,
  loading,
  error,
  isFavorite,
  isCaught,
  onBack,
  onSelectPokemon,
  onToggleFavorite,
  onToggleCaught,
  onCompare,
  onFilterByType,
}: PokemonDetailViewProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [isShiny, setIsShiny] = useState(false);
  const [selectedFlavorIdx, setSelectedFlavorIdx] = useState(0);
  const [calcLevel, setCalcLevel] = useState(50);
  const [moveMethod, setMoveMethod] = useState<PokemonMoveEntry['method'] | 'all'>('level-up');
  const [moveSearch, setMoveSearch] = useState('');

  useEffect(() => {
    setSelectedFlavorIdx(0);
    setMoveSearch('');
  }, [pokemon?.id]);

  // Keyboard navigation between previous/next Pokémon
  useEffect(() => {
    if (!pokemon) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'ArrowLeft' && pokemon.speciesId > 1) {
        onSelectPokemon(Math.max(1, pokemon.speciesId - 1));
      } else if (e.key === 'ArrowRight' && pokemon.speciesId < TOTAL_POKEMON) {
        onSelectPokemon(Math.min(TOTAL_POKEMON, pokemon.speciesId + 1));
      } else if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pokemon, onSelectPokemon, onBack]);

  const bst = useMemo(() => (pokemon ? calculateBaseStatTotal(pokemon.stats) : 0), [pokemon]);
  const defenses = useMemo(() => (pokemon ? computeTypeDefenses(pokemon.types) : null), [pokemon]);

  const filteredMoves = useMemo(() => {
    if (!pokemon) return [];
    const q = moveSearch.trim().toLowerCase();
    return pokemon.moves.filter((m) => {
      if (moveMethod !== 'all' && m.method !== moveMethod) return false;
      if (q && !m.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [pokemon, moveMethod, moveSearch]);

  if (loading && !pokemon) {
    return (
      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
        <div className="h-8 w-36 animate-pulse rounded bg-slate-200" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
          <div className="h-[540px] animate-pulse rounded-2xl bg-slate-800/80" />
          <div className="h-[540px] animate-pulse rounded-2xl bg-white" />
        </div>
      </main>
    );
  }

  if (error || !pokemon) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Couldn’t load Pokémon entry
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {error || 'Please check your connection and try again.'}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#dc0a2d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b90825]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Catalog</span>
        </button>
      </main>
    );
  }

  const prevId = pokemon.speciesId > 1 ? pokemon.speciesId - 1 : null;
  const nextId = pokemon.speciesId < TOTAL_POKEMON ? pokemon.speciesId + 1 : null;
  const femalePct = pokemon.genderRate === -1 ? null : (pokemon.genderRate / 8) * 100;
  const malePct = femalePct === null ? null : 100 - femalePct;
  const activeFlavor = pokemon.flavorTexts[selectedFlavorIdx] || pokemon.flavorTexts[0];

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      {/* Top Breadcrumb & Prev/Next Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Pokémon</span>
        </button>

        <div className="flex items-center gap-2">
          {prevId ? (
            <button
              type="button"
              onClick={() => onSelectPokemon(prevId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-medium tabular-nums text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formatDexNumber(prevId)}</span>
            </button>
          ) : null}
          {nextId ? (
            <button
              type="button"
              onClick={() => onSelectPokemon(nextId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-medium tabular-nums text-slate-700 hover:bg-slate-50"
            >
              <span>{formatDexNumber(nextId)}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Main Split: Interactive Scarlet & Violet Sprite Stage + Complete Encyclopedia Panel */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
        {/* Left: Full interactive PokéAPI Scarlet & Violet sprite stage */}
        <div className="lg:sticky lg:top-20">
          <PokemonSpriteStage
            pokemon={pokemon}
            isShiny={isShiny}
            onToggleShiny={() => setIsShiny((v) => !v)}
          />
          {pokemon.varieties.length > 1 ? (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2.5">
              <span className="px-1.5 text-xs font-medium text-slate-500">Forms</span>
              {pokemon.varieties.map((v) => (
                <button
                  key={v.name}
                  type="button"
                  onClick={() => onSelectPokemon(v.name)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    v.name === pokemon.name
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Right: Encyclopedia Detail Sheet */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {/* Header Block */}
          <div className="border-b border-slate-100 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold tabular-nums text-slate-700">
                    {formatDexNumber(pokemon.speciesId)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{pokemon.genus}</span>
                  <span aria-hidden="true">·</span>
                  <span>Gen {pokemon.generation}</span>
                  {pokemon.isLegendary ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-amber-700">Legendary</span>
                    </>
                  ) : null}
                  {pokemon.isMythical ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-purple-700">Mythical</span>
                    </>
                  ) : null}
                </div>
                <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  {pokemon.displayName}
                </h1>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {pokemon.types.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => onFilterByType(t)}
                      style={{ backgroundColor: TYPE_COLORS[t].hex }}
                      className="rounded-md px-3 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      {TYPE_COLORS[t].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => playPokemonCry(pokemon.cryUrl, playWiggleSound)}
                  aria-label={`Play ${pokemon.displayName} cry`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cry</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleCaught(pokemon.speciesId)}
                  aria-pressed={isCaught}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors ${
                    isCaught
                      ? 'bg-[#dc0a2d] text-white'
                      : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isCaught ? 'Caught' : 'Mark Caught'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(pokemon.speciesId)}
                  aria-pressed={isFavorite}
                  aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors ${
                    isFavorite
                      ? 'bg-rose-50 text-[#dc0a2d]'
                      : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart
                    className="h-3.5 w-3.5"
                    fill={isFavorite ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span>{isFavorite ? 'Saved' : 'Favorite'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCompare(pokemon.id)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Compare</span>
                </button>
              </div>
            </div>

            {/* Section Tabs */}
            <div
              role="tablist"
              aria-label="Pokémon details"
              className="mt-6 flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1"
            >
              {TABS.map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Panel Content */}
          <div className="p-6">
            {activeTab === 'overview' ? (
              <div className="space-y-6">
                {/* Pokédex Entry Text */}
                {activeFlavor ? (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-sm font-semibold text-slate-900">
                        Pokédex Entry
                      </h2>
                      {pokemon.flavorTexts.length > 1 ? (
                        <select
                          aria-label="Select game version entry"
                          value={selectedFlavorIdx}
                          onChange={(e) => setSelectedFlavorIdx(Number(e.target.value))}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700"
                        >
                          {pokemon.flavorTexts.map((f, i) => (
                            <option key={f.version} value={i}>
                              {f.version}
                            </option>
                          ))}
                        </select>
                      ) : null}
                    </div>
                    <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-slate-700">
                      {activeFlavor.text}
                    </p>
                  </div>
                ) : null}

                {/* Physical & Training Specs */}
                <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
                  <SpecRow label="Height" value={formatHeight(pokemon.heightDecimeters)} mono />
                  <SpecRow label="Weight" value={formatWeight(pokemon.weightHectograms)} mono />
                  <SpecRow label="Base Exp." value={pokemon.baseExperience ?? '—'} mono />
                  <SpecRow label="Capture Rate" value={`${pokemon.captureRate} / 255`} mono />
                  <SpecRow label="Base Happiness" value={pokemon.baseHappiness} mono />
                  <SpecRow label="Growth Rate" value={pokemon.growthRate} />
                  <SpecRow label="Habitat" value={pokemon.habitat} />
                  <SpecRow label="Egg Groups" value={pokemon.eggGroups.join(' · ') || 'None'} />
                  <SpecRow label="Color" value={formatName(pokemon.color)} />
                </div>

                {/* Gender Ratio Bar */}
                <div className="border-t border-slate-100 pt-5">
                  <h2 className="font-display text-sm font-semibold text-slate-900">
                    Gender Ratio
                  </h2>
                  {femalePct === null ? (
                    <p className="mt-1.5 text-sm text-slate-600">Genderless</p>
                  ) : (
                    <div className="mt-2">
                      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div style={{ width: `${malePct}%` }} className="bg-blue-600" />
                        <div style={{ width: `${femalePct}%` }} className="bg-pink-500" />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between font-mono text-xs tabular-nums text-slate-600">
                        <span>{malePct?.toFixed(1)}% Male</span>
                        <span>{femalePct.toFixed(1)}% Female</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Abilities */}
                <div className="border-t border-slate-100 pt-5">
                  <h2 className="font-display text-sm font-semibold text-slate-900">
                    Abilities
                  </h2>
                  <div className="mt-3 divide-y divide-slate-100">
                    {pokemon.abilities.map((a) => (
                      <div key={a.rawName} className="py-3 first:pt-0 last:pb-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{a.name}</span>
                          {a.isHidden ? (
                            <span className="text-xs font-medium text-slate-500">
                              · Hidden Ability
                            </span>
                          ) : null}
                        </div>
                        {a.shortEffect ? (
                          <p className="mt-1 text-sm leading-relaxed text-slate-600">
                            {a.shortEffect}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Held Items */}
                {pokemon.heldItems.length > 0 ? (
                  <div className="border-t border-slate-100 pt-5">
                    <h2 className="font-display text-sm font-semibold text-slate-900">
                      Held Items
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-700">
                      {pokemon.heldItems.join(' · ')}
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}

            {activeTab === 'stats' ? (
              <div className="space-y-7">
                {/* Base Stats + Level Calculator */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-sm font-semibold text-slate-900">
                        Base Stats
                      </h2>
                      <p className="font-mono text-xs tabular-nums text-slate-500">
                        Total {bst}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <label htmlFor="stat-level-select">Calc Lv.</label>
                      <select
                        id="stat-level-select"
                        value={calcLevel}
                        onChange={(e) => setCalcLevel(Number(e.target.value))}
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 font-mono tabular-nums text-slate-800"
                      >
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {pokemon.stats.map((s) => {
                      const pct = Math.min(100, (s.value / 190) * 100);
                      const isHp = s.key === 'hp';
                      const minVal = calcStatAtLevel(s.value, isHp, calcLevel, 0, 0, isHp ? 1 : 0.9);
                      const maxVal = calcStatAtLevel(s.value, isHp, calcLevel, 31, 252, isHp ? 1 : 1.1);
                      return (
                        <div key={s.key} className="grid grid-cols-[64px_42px_1fr_76px] items-center gap-3">
                          <span className="text-xs font-medium text-slate-600">{s.label}</span>
                          <span className="text-right font-mono text-sm font-semibold tabular-nums text-slate-900">
                            {s.value}
                          </span>
                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${pct}%`, backgroundColor: getStatBarColor(s.value) }}
                            />
                          </div>
                          <span className="text-right font-mono text-[11px] tabular-nums text-slate-500">
                            {minVal}–{maxVal}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Stat Radar SVG */}
                <div className="flex flex-col items-center border-t border-slate-100 pt-6">
                  <StatRadarChart stats={pokemon.stats} color={TYPE_COLORS[pokemon.types[0] || 'normal'].hex} />
                </div>

                {/* Type Defenses */}
                {defenses ? (
                  <div className="border-t border-slate-100 pt-6">
                    <h2 className="font-display text-sm font-semibold text-slate-900">
                      Defensive Type Matchups
                    </h2>
                    <div className="mt-4 space-y-3">
                      <MatchupRow label="4× Weak" types={defenses.quadWeak} onClickType={onFilterByType} />
                      <MatchupRow label="2× Weak" types={defenses.weak} onClickType={onFilterByType} />
                      <MatchupRow label="½× Resist" types={defenses.resist} onClickType={onFilterByType} />
                      <MatchupRow label="¼× Resist" types={defenses.quadResist} onClickType={onFilterByType} />
                      <MatchupRow label="Immune (0×)" types={defenses.immune} onClickType={onFilterByType} />
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {activeTab === 'evolution' ? (
              <div>
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Evolution Chain
                </h2>
                {pokemon.evolutionChain.length <= 1 ? (
                  <p className="mt-3 text-sm text-slate-600">
                    {pokemon.displayName} does not evolve.
                  </p>
                ) : (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {pokemon.evolutionChain.map((stage) => {
                      const isCurrent = stage.id === pokemon.speciesId;
                      return (
                        <button
                          key={`${stage.id}-${stage.stageIndex}`}
                          type="button"
                          onClick={() => onSelectPokemon(stage.id)}
                          className={`flex flex-col items-center rounded-xl border p-4 text-center transition-colors ${
                            isCurrent
                              ? 'border-[#dc0a2d] bg-rose-50/40'
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <div className="h-24 w-24">
                            <PokemonArtwork
                              src={getArtworkUrl(stage.id)}
                              alt={formatName(stage.name)}
                              id={stage.id}
                            />
                          </div>
                          <span className="mt-2 font-mono text-[11px] tabular-nums text-slate-500">
                            {formatDexNumber(stage.id)}
                          </span>
                          <span className="font-display text-sm font-semibold text-slate-900">
                            {formatName(stage.name)}
                          </span>
                          <span className="mt-1 text-xs text-slate-500">
                            {stage.triggerText}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : null}

            {activeTab === 'moves' ? (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                    {(
                      [
                        ['level-up', 'Level Up'],
                        ['machine', 'TM / HM'],
                        ['egg', 'Egg'],
                        ['tutor', 'Tutor'],
                        ['all', 'All'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setMoveMethod(id)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                          moveMethod === id
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input
                      type="search"
                      value={moveSearch}
                      onChange={(e) => setMoveSearch(e.target.value)}
                      placeholder="Filter moves..."
                      aria-label="Filter moves"
                      className="w-44 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="mt-4 max-h-[420px] overflow-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                      <tr>
                        <th className="px-4 py-2.5">Move</th>
                        <th className="px-4 py-2.5">Method</th>
                        <th className="px-4 py-2.5 text-right">Level</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredMoves.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="px-4 py-8 text-center text-xs text-slate-500">
                            No moves match this filter.
                          </td>
                        </tr>
                      ) : (
                        filteredMoves.slice(0, 150).map((m, i) => (
                          <tr key={`${m.rawName}-${m.method}-${i}`} className="hover:bg-slate-50">
                            <td className="px-4 py-2 font-medium text-slate-900">{m.name}</td>
                            <td className="px-4 py-2 text-xs text-slate-500">{formatName(m.method)}</td>
                            <td className="px-4 py-2 text-right font-mono text-xs tabular-nums text-slate-700">
                              {m.method === 'level-up' ? m.level || '—' : '—'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {activeTab === 'sprites' ? (
              <SpritesGallery pokemon={pokemon} />
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}

interface SpriteGalleryItem {
  label: string;
  src: string;
}

function presentItems(items: { label: string; src: string | null }[]): SpriteGalleryItem[] {
  return items.filter((item): item is SpriteGalleryItem => Boolean(item.src));
}

function SpritesGallery({ pokemon }: { pokemon: PokemonDetail }) {
  const sv = pokemon.sprites.scarletViolet;
  const sd = pokemon.sprites.showdown;

  const svItems = presentItems([
    { label: 'Front', src: sv.frontDefault },
    { label: 'Back', src: sv.backDefault },
    { label: 'Shiny Front', src: sv.frontShiny },
    { label: 'Shiny Back', src: sv.backShiny },
    { label: 'Female Front', src: sv.frontFemale },
    { label: 'Female Shiny', src: sv.frontShinyFemale },
    { label: 'Menu Icon', src: sv.icon },
  ]);

  const sdItems = presentItems([
    { label: 'Front', src: sd.frontDefault },
    { label: 'Back', src: sd.backDefault },
    { label: 'Shiny Front', src: sd.frontShiny },
    { label: 'Shiny Back', src: sd.backShiny },
  ]);

  const otherItems = presentItems([
    { label: 'Official Artwork', src: pokemon.sprites.officialArtwork },
    { label: 'Official Shiny', src: pokemon.sprites.officialArtworkShiny },
    { label: 'HOME Render', src: pokemon.sprites.homeDefault },
    { label: 'HOME Shiny', src: pokemon.sprites.homeShiny },
    { label: 'Classic Front', src: pokemon.sprites.frontDefault },
    { label: 'Classic Shiny', src: pokemon.sprites.frontShiny },
  ]);

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Scarlet &amp; Violet (Gen IX)
          </h2>
          {svItems.length > 0 ? (
            <span className="text-xs text-slate-500">Official animated sprites</span>
          ) : null}
        </div>
        {svItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {svItems.map((item) => (
              <div
                key={`sv-${item.label}`}
                className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <div className="flex h-24 w-24 items-center justify-center">
                  <PokemonArtwork
                    src={item.src}
                    alt={`${pokemon.displayName} Scarlet & Violet ${item.label}`}
                    id={pokemon.id}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <span className="mt-2 text-xs font-medium text-slate-600">{item.label}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-4 text-xs text-slate-600">
            {pokemon.displayName} does not appear in Pokémon Scarlet &amp; Violet, so PokéAPI has no Gen IX sprite for it. Showing animated Showdown and official artwork below.
          </p>
        )}
      </div>

      {sdItems.length > 0 ? (
        <div className="border-t border-slate-100 pt-5">
          <h2 className="mb-3 font-display text-sm font-semibold text-slate-900">
            Animated Battle Sprites (Showdown)
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {sdItems.map((item) => (
              <div
                key={`sd-${item.label}`}
                className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex h-20 w-20 items-center justify-center">
                  <PokemonArtwork
                    src={item.src}
                    alt={`${pokemon.displayName} Showdown ${item.label}`}
                    id={pokemon.id}
                    className="h-16 w-auto max-w-full object-contain [image-rendering:pixelated]"
                  />
                </div>
                <span className="mt-2 text-xs font-medium text-slate-600">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="border-t border-slate-100 pt-5">
        <h2 className="mb-3 font-display text-sm font-semibold text-slate-900">
          Artwork, HOME &amp; Classic
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {otherItems.map((item) => (
            <div
              key={`other-${item.label}`}
              className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-3.5"
            >
              <div className="flex h-24 w-24 items-center justify-center">
                <PokemonArtwork
                  src={item.src}
                  alt={`${pokemon.displayName} ${item.label}`}
                  id={pokemon.id}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <span className="mt-2 text-xs font-medium text-slate-600">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SpecRow({ label, value, mono }: { label: string; value: string | number; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className={`mt-0.5 text-sm font-medium text-slate-900 ${mono ? 'font-mono tabular-nums' : ''}`}>
        {value}
      </dd>
    </div>
  );
}

function MatchupRow({
  label,
  types,
  onClickType,
}: {
  label: string;
  types: PokemonTypeName[];
  onClickType: (t: PokemonTypeName) => void;
}) {
  if (types.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
      <span className="w-24 shrink-0 text-xs font-medium text-slate-600">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {types.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onClickType(t)}
            style={{ backgroundColor: TYPE_COLORS[t].hex }}
            className="rounded px-2.5 py-0.5 text-xs font-semibold text-white transition-opacity hover:opacity-85"
          >
            {TYPE_COLORS[t].label}
          </button>
        ))}
      </div>
    </div>
  );
}

function StatRadarChart({ stats, color }: { stats: PokemonDetail['stats']; color: string }) {
  const size = 240;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 84;
  const maxStat = 180;

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / stats.length - Math.PI / 2;
    const r = (Math.min(value, maxStat) / maxStat) * radius;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r] as const;
  };

  const polygonPoints = stats.map((s, i) => getPoint(i, s.value).join(',')).join(' ');

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="h-56 w-56"
      role="img"
      aria-label="Base stat radar chart"
    >
      {[0.33, 0.66, 1].map((scale) => (
        <polygon
          key={scale}
          points={stats.map((_, i) => getPoint(i, maxStat * scale).join(',')).join(' ')}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="1"
        />
      ))}
      {stats.map((s, i) => {
        const [x, y] = getPoint(i, maxStat);
        const [lx, ly] = getPoint(i, maxStat + 34);
        return (
          <g key={s.key}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="#e2e8f0" strokeWidth="1" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-slate-600 font-mono text-[10px] font-medium"
            >
              {s.shortLabel}
            </text>
          </g>
        );
      })}
      <polygon points={polygonPoints} fill={color} fillOpacity={0.28} stroke={color} strokeWidth="2.5" />
      {stats.map((s, i) => {
        const [x, y] = getPoint(i, s.value);
        return <circle key={s.key} cx={x} cy={y} r="3.5" fill={color} />;
      })}
    </svg>
  );
}
