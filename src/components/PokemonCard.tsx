import { Check, Heart } from 'lucide-react';
import { TYPE_COLORS } from '../data/pokemonConstants';
import type { PokemonListItem } from '../types/pokemon';
import { formatDexNumber, formatName, getArtworkUrl } from '../utils/pokedex';
import { PokemonArtwork } from './PokemonArtwork';

interface PokemonCardProps {
  pokemon: PokemonListItem;
  isFavorite: boolean;
  isCaught: boolean;
  onSelect: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCaught: (id: number) => void;
}

export function PokemonCard({
  pokemon,
  isFavorite,
  isCaught,
  onSelect,
  onToggleFavorite,
  onToggleCaught,
}: PokemonCardProps) {
  const displayName = formatName(pokemon.name);
  const primaryType = pokemon.types?.[0];
  const accentHex = primaryType ? TYPE_COLORS[primaryType].hex : '#dc0a2d';

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="flex items-center justify-between px-3 pt-3">
        <span className="font-mono text-xs font-medium tabular-nums text-slate-500">
          {formatDexNumber(pokemon.id)}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCaught(pokemon.id);
            }}
            aria-label={isCaught ? `Mark ${displayName} as not caught` : `Mark ${displayName} as caught`}
            aria-pressed={isCaught}
            className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              isCaught
                ? 'bg-[#dc0a2d] text-white'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(pokemon.id);
            }}
            aria-label={isFavorite ? `Remove ${displayName} from favorites` : `Add ${displayName} to favorites`}
            aria-pressed={isFavorite}
            className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              isFavorite
                ? 'bg-rose-50 text-[#dc0a2d]'
                : 'text-slate-400 hover:bg-slate-100 hover:text-rose-600'
            }`}
          >
            <Heart
              className="h-3.5 w-3.5"
              fill={isFavorite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(pokemon.id)}
        className="flex flex-1 flex-col items-center px-3 pb-4 pt-1 text-left focus-visible:outline-offset-[-2px]"
      >
        <div className="relative flex h-32 w-full items-center justify-center p-2">
          <PokemonArtwork
            src={getArtworkUrl(pokemon.id)}
            alt={displayName}
            id={pokemon.id}
            accentColor={accentHex}
            className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
          />
        </div>

        <div className="mt-2 flex w-full flex-col gap-0.5 border-t border-slate-100 pt-2.5">
          <h3 className="truncate font-display text-base font-semibold text-slate-900">
            {displayName}
          </h3>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            {pokemon.types && pokemon.types.length > 0 ? (
              <span className="truncate">
                {pokemon.types.map((t, i) => (
                  <span key={t}>
                    {i > 0 ? <span className="mx-1 text-slate-300">/</span> : null}
                    <span className="font-medium" style={{ color: TYPE_COLORS[t].darkHex }}>
                      {TYPE_COLORS[t].label}
                    </span>
                  </span>
                ))}
              </span>
            ) : (
              <span>Gen {pokemon.generation}</span>
            )}
          </div>
        </div>
      </button>
    </article>
  );
}
