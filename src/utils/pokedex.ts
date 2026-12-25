import { ALL_TYPES, GENERATIONS, TYPE_CHART } from '../data/pokemonConstants';
import type {
  DefenseMatchup,
  EvolutionStageNode,
  OffenseMatchup,
  PokemonListItem,
  PokemonSprites,
  PokemonStatEntry,
  PokemonTypeName,
  SortOption,
  SpriteSourceMode,
  VersionSpriteSet,
} from '../types/pokemon';

const OFFICIAL_ARTWORK_BASE =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork';
const HOME_SPRITE_BASE =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home';
const CLASSIC_SPRITE_BASE =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

export function getArtworkUrl(id: number): string {
  return `${OFFICIAL_ARTWORK_BASE}/${id}.png`;
}

export function getShinyArtworkUrl(id: number): string {
  return `${OFFICIAL_ARTWORK_BASE}/shiny/${id}.png`;
}

export function getHomeSpriteUrl(id: number, shiny = false): string {
  return shiny ? `${HOME_SPRITE_BASE}/shiny/${id}.png` : `${HOME_SPRITE_BASE}/${id}.png`;
}

export function getClassicSpriteUrl(id: number, back = false, shiny = false): string {
  if (back && shiny) return `${CLASSIC_SPRITE_BASE}/back/shiny/${id}.png`;
  if (back) return `${CLASSIC_SPRITE_BASE}/back/${id}.png`;
  if (shiny) return `${CLASSIC_SPRITE_BASE}/shiny/${id}.png`;
  return `${CLASSIC_SPRITE_BASE}/${id}.png`;
}

export function formatDexNumber(id: number): string {
  return `#${String(id).padStart(4, '0')}`;
}

export function extractIdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : 0;
}

const SPECIAL_DISPLAY_NAMES: Record<string, string> = {
  'nidoran-f': 'Nidoran♀',
  'nidoran-m': 'Nidoran♂',
  'farfetchd': "Farfetch'd",
  'sirfetchd': "Sirfetch'd",
  'mr-mime': 'Mr. Mime',
  'mr-rime': 'Mr. Rime',
  'mime-jr': 'Mime Jr.',
  'ho-oh': 'Ho-Oh',
  'porygon-z': 'Porygon-Z',
  'type-null': 'Type: Null',
  'jangmo-o': 'Jangmo-o',
  'hakamo-o': 'Hakamo-o',
  'kommo-o': 'Kommo-o',
  'tapu-koko': 'Tapu Koko',
  'tapu-lele': 'Tapu Lele',
  'tapu-bulu': 'Tapu Bulu',
  'tapu-fini': 'Tapu Fini',
  'flabebe': 'Flabébé',
  'wo-chien': 'Wo-Chien',
  'chien-pao': 'Chien-Pao',
  'ting-lu': 'Ting-Lu',
  'chi-yu': 'Chi-Yu',
  'roaring-moon': 'Roaring Moon',
  'iron-valiant': 'Iron Valiant',
  'legends-za': 'Legends: Z-A',
  'legends-arceus': 'Legends: Arceus',
  'lets-go-pikachu': "Let's Go, Pikachu!",
  'lets-go-eevee': "Let's Go, Eevee!",
};

export function formatName(raw: string): string {
  if (!raw) return '';
  const lower = raw.toLowerCase();
  if (SPECIAL_DISPLAY_NAMES[lower]) return SPECIAL_DISPLAY_NAMES[lower];
  return lower
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

export function formatHeight(decimeters: number): string {
  const meters = decimeters / 10;
  const totalInches = meters * 39.3701;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  const adjustedFeet = inches === 12 ? feet + 1 : feet;
  const adjustedInches = inches === 12 ? 0 : inches;
  return `${meters.toFixed(1)} m (${adjustedFeet}'${String(adjustedInches).padStart(2, '0')}")`;
}

export function formatWeight(hectograms: number): string {
  const kg = hectograms / 10;
  const lbs = kg * 2.20462;
  return `${kg.toFixed(1)} kg (${lbs.toFixed(1)} lbs)`;
}

export function getGenerationForId(id: number): number {
  for (let i = 1; i < GENERATIONS.length; i++) {
    if (id >= GENERATIONS[i].start && id <= GENERATIONS[i].end) {
      return GENERATIONS[i].id;
    }
  }
  return 9;
}

export function calculateBaseStatTotal(stats: PokemonStatEntry[]): number {
  return stats.reduce((sum, s) => sum + s.value, 0);
}

/**
 * Standard Pokémon main-series stat calculation formula.
 * natureMultiplier: 0.9 (hindering), 1.0 (neutral), 1.1 (beneficial)
 */
export function calcStatAtLevel(
  base: number,
  isHp: boolean,
  level: number,
  iv = 31,
  ev = 0,
  natureMultiplier = 1.0,
): number {
  const clampedLevel = Math.max(1, Math.min(100, Math.round(level)));
  const clampedIv = Math.max(0, Math.min(31, Math.round(iv)));
  const clampedEv = Math.max(0, Math.min(252, Math.round(ev)));
  if (isHp) {
    if (base === 1) return 1; // Shedinja special rule
    return Math.floor(((2 * base + clampedIv + Math.floor(clampedEv / 4)) * clampedLevel) / 100) + clampedLevel + 10;
  }
  const raw = Math.floor(((2 * base + clampedIv + Math.floor(clampedEv / 4)) * clampedLevel) / 100) + 5;
  return Math.floor(raw * natureMultiplier);
}

export function getTypeEffectiveness(
  attackType: PokemonTypeName,
  defenderTypes: PokemonTypeName[],
): number {
  const row = TYPE_CHART[attackType];
  return defenderTypes.reduce((mult, defType) => mult * (row[defType] ?? 1), 1);
}

export function computeTypeDefenses(defenderTypes: PokemonTypeName[]): DefenseMatchup {
  const result: DefenseMatchup = {
    quadWeak: [],
    weak: [],
    neutral: [],
    resist: [],
    quadResist: [],
    immune: [],
  };
  for (const attacker of ALL_TYPES) {
    const mult = getTypeEffectiveness(attacker, defenderTypes);
    if (mult === 0) result.immune.push(attacker);
    else if (mult >= 4) result.quadWeak.push(attacker);
    else if (mult >= 2) result.weak.push(attacker);
    else if (mult <= 0.25) result.quadResist.push(attacker);
    else if (mult <= 0.5) result.resist.push(attacker);
    else result.neutral.push(attacker);
  }
  return result;
}

export function computeTypeOffense(attackType: PokemonTypeName): OffenseMatchup {
  const row = TYPE_CHART[attackType];
  const superEffective: PokemonTypeName[] = [];
  const notVeryEffective: PokemonTypeName[] = [];
  const noEffect: PokemonTypeName[] = [];
  for (const defender of ALL_TYPES) {
    const mult = row[defender] ?? 1;
    if (mult === 0) noEffect.push(defender);
    else if (mult >= 2) superEffective.push(defender);
    else if (mult <= 0.5) notVeryEffective.push(defender);
  }
  return { superEffective, notVeryEffective, noEffect };
}

export function getStatBarColor(value: number): string {
  if (value >= 130) return '#0891b2';
  if (value >= 100) return '#16a34a';
  if (value >= 75) return '#65a30d';
  if (value >= 55) return '#d97706';
  return '#dc2626';
}

export function filterAndSortPokemon(
  list: PokemonListItem[],
  options: {
    query: string;
    generation: number;
    typeFilter: PokemonTypeName | 'all';
    typeMemberSet?: Set<number> | null;
    sort: SortOption;
  },
): PokemonListItem[] {
  const rawQuery = options.query.trim().toLowerCase().replace(/^#/, '');
  const numericQuery = /^\d+$/.test(rawQuery) ? Number(rawQuery) : null;

  const filtered = list.filter((p) => {
    if (options.generation !== 0 && p.generation !== options.generation) {
      return false;
    }
    if (options.typeFilter !== 'all') {
      if (options.typeMemberSet && options.typeMemberSet.size > 0) {
        if (!options.typeMemberSet.has(p.id)) return false;
      } else if (p.types && !p.types.includes(options.typeFilter)) {
        return false;
      } else if (!p.types) {
        return false;
      }
    }
    if (!rawQuery) return true;
    if (numericQuery !== null) {
      return String(p.id).includes(rawQuery) || p.id === numericQuery;
    }
    const displayLower = formatName(p.name).toLowerCase();
    return p.name.toLowerCase().includes(rawQuery) || displayLower.includes(rawQuery);
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (options.sort) {
      case 'id-desc':
        return b.id - a.id;
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      case 'id-asc':
      default:
        return a.id - b.id;
    }
  });
  return sorted;
}

export interface RawEvolutionDetail {
  min_level?: number | null;
  trigger?: { name: string } | null;
  item?: { name: string } | null;
  held_item?: { name: string } | null;
  min_happiness?: number | null;
  min_affection?: number | null;
  min_beauty?: number | null;
  time_of_day?: string;
  known_move?: { name: string } | null;
  known_move_type?: { name: string } | null;
  location?: { name: string } | null;
  needs_overworld_rain?: boolean;
  turn_upside_down?: boolean;
  gender?: number | null;
  trade_species?: { name: string } | null;
}

export interface RawEvolutionNode {
  species: { name: string; url: string };
  evolution_details: RawEvolutionDetail[];
  evolves_to: RawEvolutionNode[];
}

export function describeEvolutionDetail(details: RawEvolutionDetail[]): string {
  if (!details || details.length === 0) return '';
  const d = details[0];
  const parts: string[] = [];

  const trigger = d.trigger?.name;
  if (trigger === 'trade') {
    parts.push('Trade');
    if (d.held_item?.name) parts.push(`holding ${formatName(d.held_item.name)}`);
    if (d.trade_species?.name) parts.push(`for ${formatName(d.trade_species.name)}`);
  } else if (trigger === 'use-item' && d.item?.name) {
    parts.push(formatName(d.item.name));
  } else if (d.min_level) {
    parts.push(`Lv. ${d.min_level}`);
  } else if (d.min_happiness) {
    parts.push(`Friendship ${d.min_happiness}+`);
  } else if (d.min_affection) {
    parts.push(`Affection ${d.min_affection}+`);
  } else if (d.min_beauty) {
    parts.push(`High Beauty`);
  } else if (d.known_move?.name) {
    parts.push(`Knows ${formatName(d.known_move.name)}`);
  } else if (d.known_move_type?.name) {
    parts.push(`${formatName(d.known_move_type.name)}-type move`);
  } else if (trigger === 'shed') {
    parts.push('Lv. 20 (empty slot)');
  } else if (trigger && trigger !== 'level-up') {
    parts.push(formatName(trigger));
  } else {
    parts.push('Level up');
  }

  if (d.time_of_day) parts.push(`(${d.time_of_day})`);
  if (d.held_item?.name && trigger !== 'trade') parts.push(`holding ${formatName(d.held_item.name)}`);
  if (d.location?.name) parts.push(`at ${formatName(d.location.name)}`);
  if (d.needs_overworld_rain) parts.push('in rain');
  if (d.turn_upside_down) parts.push('upside down');
  if (d.gender === 1) parts.push('Female');
  if (d.gender === 2) parts.push('Male');

  return parts.join(' ');
}

export function parseEvolutionChain(root: RawEvolutionNode | null | undefined): EvolutionStageNode[] {
  if (!root) return [];
  const result: EvolutionStageNode[] = [];

  const visit = (node: RawEvolutionNode, fromId: number | null, stageIndex: number) => {
    const id = extractIdFromUrl(node.species.url);
    if (!id) return;
    result.push({
      id,
      name: node.species.name,
      triggerText: fromId === null ? 'Base form' : describeEvolutionDetail(node.evolution_details),
      evolvesFromId: fromId,
      stageIndex,
    });
    for (const child of node.evolves_to || []) {
      visit(child, id, stageIndex + 1);
    }
  };

  visit(root, null, 0);
  return result;
}

export function pickVersionSprite(
  set: VersionSpriteSet | null | undefined,
  opts: { back: boolean; shiny: boolean; female: boolean },
): string | null {
  if (!set) return null;
  const { back, shiny, female } = opts;

  if (back) {
    if (female && shiny && set.backShinyFemale) return set.backShinyFemale;
    if (female && !shiny && set.backFemale) return set.backFemale;
    if (shiny && set.backShiny) return set.backShiny;
    if (set.backDefault) return set.backDefault;
    // Do not fall back to front when caller specifically checks back unless handled higher up
    return null;
  }

  if (female && shiny && set.frontShinyFemale) return set.frontShinyFemale;
  if (female && !shiny && set.frontFemale) return set.frontFemale;
  if (shiny && set.frontShiny) return set.frontShiny;
  if (set.frontDefault) return set.frontDefault;
  return null;
}

export function hasFemaleSprite(sprites: PokemonSprites, source: SpriteSourceMode): boolean {
  if (source === 'sv') {
    return Boolean(sprites.scarletViolet.frontFemale || sprites.scarletViolet.frontShinyFemale);
  }
  if (source === 'showdown') {
    return Boolean(sprites.showdown.frontFemale || sprites.showdown.frontShinyFemale);
  }
  if (source === 'home') {
    return Boolean(sprites.homeFemale || sprites.homeShinyFemale);
  }
  return false;
}

export function hasBackSprite(sprites: PokemonSprites, source: SpriteSourceMode): boolean {
  if (source === 'sv') {
    return Boolean(sprites.scarletViolet.backDefault || sprites.scarletViolet.backShiny);
  }
  if (source === 'showdown') {
    return Boolean(sprites.showdown.backDefault || sprites.showdown.backShiny);
  }
  return false;
}

export function getSpriteSourceLabel(source: SpriteSourceMode): string {
  switch (source) {
    case 'sv':
      return 'Scarlet & Violet';
    case 'showdown':
      return 'Showdown';
    case 'home':
      return 'HOME';
    case 'artwork':
      return 'Artwork';
  }
}

export interface ResolvedSprite {
  url: string;
  resolvedSource: SpriteSourceMode;
  isFallback: boolean;
  isBackView: boolean;
}

export function resolveSpriteUrl(
  sprites: PokemonSprites,
  opts: { source: SpriteSourceMode; back: boolean; shiny: boolean; female: boolean },
): ResolvedSprite {
  const { source, back, shiny, female } = opts;

  const trySource = (src: SpriteSourceMode, allowBack: boolean): { url: string; isBackView: boolean } | null => {
    if (src === 'sv') {
      if (allowBack && back) {
        const backUrl = pickVersionSprite(sprites.scarletViolet, { back: true, shiny, female });
        if (backUrl) return { url: backUrl, isBackView: true };
      }
      const frontUrl = pickVersionSprite(sprites.scarletViolet, { back: false, shiny, female });
      if (frontUrl && !back) return { url: frontUrl, isBackView: false };
      return null;
    }
    if (src === 'showdown') {
      if (allowBack && back) {
        const backUrl = pickVersionSprite(sprites.showdown, { back: true, shiny, female });
        if (backUrl) return { url: backUrl, isBackView: true };
      }
      const frontUrl = pickVersionSprite(sprites.showdown, { back: false, shiny, female });
      if (frontUrl && !back) return { url: frontUrl, isBackView: false };
      return null;
    }
    if (src === 'home') {
      if (back) return null;
      if (female && shiny && sprites.homeShinyFemale) return { url: sprites.homeShinyFemale, isBackView: false };
      if (female && !shiny && sprites.homeFemale) return { url: sprites.homeFemale, isBackView: false };
      const homeUrl = shiny ? sprites.homeShiny || sprites.homeDefault : sprites.homeDefault;
      return homeUrl ? { url: homeUrl, isBackView: false } : null;
    }
    if (src === 'artwork') {
      if (back) return null;
      const artUrl = shiny
        ? sprites.officialArtworkShiny || sprites.officialArtwork
        : sprites.officialArtwork;
      return artUrl ? { url: artUrl, isBackView: false } : null;
    }
    return null;
  };

  // Fallback priority order starting from the requested source
  const orderMap: Record<SpriteSourceMode, SpriteSourceMode[]> = {
    sv: ['sv', 'showdown', 'home', 'artwork'],
    showdown: ['showdown', 'sv', 'home', 'artwork'],
    home: ['home', 'sv', 'showdown', 'artwork'],
    artwork: ['artwork', 'home', 'sv', 'showdown'],
  };
  const chain = orderMap[source];

  // First pass: respect back view strictly when requested
  if (back) {
    for (const candidate of chain) {
      const hit = trySource(candidate, true);
      if (hit) {
        return {
          url: hit.url,
          resolvedSource: candidate,
          isFallback: candidate !== source,
          isBackView: true,
        };
      }
    }
  }

  // Second pass: allow front sprite from best available source in chain
  for (const candidate of chain) {
    if (candidate === 'sv') {
      const url = pickVersionSprite(sprites.scarletViolet, { back: false, shiny, female });
      if (url) return { url, resolvedSource: 'sv', isFallback: source !== 'sv', isBackView: false };
    } else if (candidate === 'showdown') {
      const url = pickVersionSprite(sprites.showdown, { back: false, shiny, female });
      if (url) return { url, resolvedSource: 'showdown', isFallback: source !== 'showdown', isBackView: false };
    } else if (candidate === 'home') {
      const url =
        female && shiny && sprites.homeShinyFemale
          ? sprites.homeShinyFemale
          : female && !shiny && sprites.homeFemale
            ? sprites.homeFemale
            : shiny
              ? sprites.homeShiny || sprites.homeDefault
              : sprites.homeDefault;
      if (url) return { url, resolvedSource: 'home', isFallback: source !== 'home', isBackView: false };
    } else if (candidate === 'artwork') {
      const url = shiny ? sprites.officialArtworkShiny || sprites.officialArtwork : sprites.officialArtwork;
      if (url) return { url, resolvedSource: 'artwork', isFallback: source !== 'artwork', isBackView: false };
    }
  }

  return {
    url: sprites.officialArtwork || sprites.frontDefault || '',
    resolvedSource: 'artwork',
    isFallback: source !== 'artwork',
    isBackView: false,
  };
}

