import { SEED_POKEMON_LIST, TOTAL_POKEMON } from '../data/pokemonConstants';
import type {
  PokemonAbilityEntry,
  PokemonDetail,
  PokemonFlavorEntry,
  PokemonListItem,
  PokemonMoveEntry,
  PokemonStatEntry,
  PokemonTypeName,
  PokemonVariety,
} from '../types/pokemon';
import {
  extractIdFromUrl,
  formatName,
  getClassicSpriteUrl,
  getGenerationForId,
  getHomeSpriteUrl,
  getShinyArtworkUrl,
  getArtworkUrl,
  parseEvolutionChain,
  type RawEvolutionNode,
} from '../utils/pokedex';

const POKEAPI_BASE = 'https://pokeapi.co/api/v2';

const STAT_META: Record<
  PokemonStatEntry['key'],
  { label: string; shortLabel: string }
> = {
  hp: { label: 'HP', shortLabel: 'HP' },
  attack: { label: 'Attack', shortLabel: 'Atk' },
  defense: { label: 'Defense', shortLabel: 'Def' },
  'special-attack': { label: 'Sp. Atk', shortLabel: 'SpA' },
  'special-defense': { label: 'Sp. Def', shortLabel: 'SpD' },
  speed: { label: 'Speed', shortLabel: 'Spe' },
};

const detailCache = new Map<string | number, PokemonDetail>();
const typeMembersCache = new Map<PokemonTypeName, Set<number>>();
const abilityEffectCache = new Map<string, string>();
let catalogCache: PokemonListItem[] | null = null;

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`PokéAPI request failed (${res.status}): ${url}`);
  }
  return res.json() as Promise<T>;
}

interface RawListResponse {
  results: { name: string; url: string }[];
}

export async function fetchAllPokemonCatalog(): Promise<PokemonListItem[]> {
  if (catalogCache && catalogCache.length >= TOTAL_POKEMON) return catalogCache;

  try {
    const raw = await fetchJson<RawListResponse>(
      `${POKEAPI_BASE}/pokemon?limit=${TOTAL_POKEMON}&offset=0`,
    );
    const seedTypeMap = new Map<number, PokemonTypeName[]>();
    for (const seed of SEED_POKEMON_LIST) {
      if (seed.types) seedTypeMap.set(seed.id, seed.types);
    }
    const items: PokemonListItem[] = raw.results
      .map((entry) => {
        const id = extractIdFromUrl(entry.url);
        return {
          id,
          name: entry.name,
          generation: getGenerationForId(id),
          types: seedTypeMap.get(id),
        };
      })
      .filter((item) => item.id >= 1 && item.id <= TOTAL_POKEMON)
      .sort((a, b) => a.id - b.id);

    catalogCache = items;
    return items;
  } catch {
    return SEED_POKEMON_LIST;
  }
}

export async function fetchPokemonIdsByType(type: PokemonTypeName): Promise<Set<number>> {
  const cached = typeMembersCache.get(type);
  if (cached) return cached;
  try {
    const raw = await fetchJson<{ pokemon: { pokemon: { url: string } }[] }>(
      `${POKEAPI_BASE}/type/${type}`,
    );
    const ids = new Set<number>();
    for (const entry of raw.pokemon) {
      const id = extractIdFromUrl(entry.pokemon.url);
      if (id >= 1 && id <= TOTAL_POKEMON) ids.add(id);
    }
    typeMembersCache.set(type, ids);
    return ids;
  } catch {
    return new Set<number>();
  }
}

interface RawVersionSpriteNode {
  front_default?: string | null;
  front_shiny?: string | null;
  back_default?: string | null;
  back_shiny?: string | null;
  front_female?: string | null;
  back_female?: string | null;
  front_shiny_female?: string | null;
  back_shiny_female?: string | null;
  icons?: { front_default?: string | null } | null;
}

interface RawPokemonResponse {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number | null;
  species: { name: string; url: string };
  types: { slot: number; type: { name: PokemonTypeName } }[];
  stats: { base_stat: number; stat: { name: PokemonStatEntry['key'] } }[];
  abilities: { is_hidden: boolean; ability: { name: string; url: string } }[];
  moves: {
    move: { name: string };
    version_group_details: {
      level_learned_at: number;
      move_learn_method: { name: string };
      version_group: { name: string };
    }[];
  }[];
  cries?: { latest?: string | null; legacy?: string | null };
  held_items?: { item: { name: string } }[];
  sprites?: RawVersionSpriteNode & {
    other?: {
      'official-artwork'?: { front_default?: string | null; front_shiny?: string | null };
      home?: RawVersionSpriteNode;
      showdown?: RawVersionSpriteNode;
    };
    versions?: {
      'generation-ix'?: {
        'scarlet-violet'?: RawVersionSpriteNode;
      };
    };
  };
}

interface RawSpeciesResponse {
  id: number;
  name: string;
  capture_rate: number;
  base_happiness: number | null;
  gender_rate: number;
  is_legendary: boolean;
  is_mythical: boolean;
  is_baby: boolean;
  color: { name: string } | null;
  shape: { name: string } | null;
  habitat: { name: string } | null;
  growth_rate: { name: string } | null;
  egg_groups: { name: string }[];
  genera: { genus: string; language: { name: string } }[];
  flavor_text_entries: {
    flavor_text: string;
    language: { name: string };
    version: { name: string };
  }[];
  evolution_chain?: { url: string } | null;
  varieties: { is_default: boolean; pokemon: { name: string; url: string } }[];
}

function cleanFlavorText(text: string): string {
  return text.replace(/[\f\n\r\t]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export async function fetchAbilityEffect(url: string): Promise<string> {
  const cached = abilityEffectCache.get(url);
  if (cached) return cached;
  try {
    const raw = await fetchJson<{
      effect_entries: { effect: string; short_effect: string; language: { name: string } }[];
      flavor_text_entries: { flavor_text: string; language: { name: string } }[];
    }>(url);
    const enEffect = raw.effect_entries.find((e) => e.language.name === 'en');
    const enFlavor = raw.flavor_text_entries.find((e) => e.language.name === 'en');
    const text = cleanFlavorText(enEffect?.short_effect || enFlavor?.flavor_text || 'No description available.');
    abilityEffectCache.set(url, text);
    return text;
  } catch {
    return 'Description unavailable.';
  }
}

export async function fetchPokemonDetail(idOrName: number | string): Promise<PokemonDetail> {
  const key = typeof idOrName === 'string' ? idOrName.toLowerCase().trim() : idOrName;
  const cached = detailCache.get(key);
  if (cached) return cached;

  const pokemon = await fetchJson<RawPokemonResponse>(`${POKEAPI_BASE}/pokemon/${encodeURIComponent(String(key))}`);
  const speciesId = extractIdFromUrl(pokemon.species.url) || pokemon.id;

  const [species, abilityEffects] = await Promise.all([
    fetchJson<RawSpeciesResponse>(pokemon.species.url).catch(() => null),
    Promise.all(pokemon.abilities.slice(0, 4).map((a) => fetchAbilityEffect(a.ability.url))),
  ]);

  let evolutionChain = [] as PokemonDetail['evolutionChain'];
  if (species?.evolution_chain?.url) {
    try {
      const evoRaw = await fetchJson<{ chain: RawEvolutionNode }>(species.evolution_chain.url);
      evolutionChain = parseEvolutionChain(evoRaw.chain);
    } catch {
      evolutionChain = [];
    }
  }

  const genus =
    species?.genera.find((g) => g.language.name === 'en')?.genus || 'Pokémon';

  const seenVersions = new Set<string>();
  const flavorTexts: PokemonFlavorEntry[] = [];
  if (species) {
    for (let i = species.flavor_text_entries.length - 1; i >= 0; i--) {
      const entry = species.flavor_text_entries[i];
      if (entry.language.name !== 'en') continue;
      const versionLabel = formatName(entry.version.name);
      if (seenVersions.has(versionLabel)) continue;
      seenVersions.add(versionLabel);
      flavorTexts.push({
        version: versionLabel,
        text: cleanFlavorText(entry.flavor_text),
      });
      if (flavorTexts.length >= 10) break;
    }
  }

  const types: PokemonTypeName[] = [...pokemon.types]
    .sort((a, b) => a.slot - b.slot)
    .map((t) => t.type.name);

  const stats: PokemonStatEntry[] = pokemon.stats.map((s) => {
    const meta = STAT_META[s.stat.name] || { label: s.stat.name, shortLabel: s.stat.name };
    return {
      key: s.stat.name,
      label: meta.label,
      shortLabel: meta.shortLabel,
      value: s.base_stat,
    };
  });

  const abilities: PokemonAbilityEntry[] = pokemon.abilities.map((a, idx) => ({
    name: formatName(a.ability.name),
    rawName: a.ability.name,
    isHidden: a.is_hidden,
    url: a.ability.url,
    shortEffect: abilityEffects[idx] || undefined,
  }));

  // Deduplicate moves by latest version group detail for each method
  const moves: PokemonMoveEntry[] = [];
  for (const m of pokemon.moves) {
    const details = m.version_group_details;
    if (!details || details.length === 0) continue;
    const latest = details[details.length - 1];
    const methodName = latest.move_learn_method.name;
    const method: PokemonMoveEntry['method'] =
      methodName === 'level-up' || methodName === 'machine' || methodName === 'egg' || methodName === 'tutor'
        ? methodName
        : 'other';
    moves.push({
      name: formatName(m.move.name),
      rawName: m.move.name,
      method,
      level: latest.level_learned_at,
      versionGroup: formatName(latest.version_group.name),
    });
  }
  moves.sort((a, b) => {
    if (a.method === 'level-up' && b.method === 'level-up') {
      return a.level - b.level || a.name.localeCompare(b.name);
    }
    return a.name.localeCompare(b.name);
  });

  const varieties: PokemonVariety[] = (species?.varieties || []).map((v) => {
    const vId = extractIdFromUrl(v.pokemon.url);
    const suffix = v.pokemon.name.replace(species?.name || '', '').replace(/^-/, '');
    return {
      name: v.pokemon.name,
      label: v.is_default ? 'Standard' : formatName(suffix || v.pokemon.name),
      isDefault: v.is_default,
      pokemonId: vId,
    };
  });

  const svRaw = pokemon.sprites?.versions?.['generation-ix']?.['scarlet-violet'];
  const sdRaw = pokemon.sprites?.other?.showdown;
  const homeRaw = pokemon.sprites?.other?.home;

  const mapVersionSet = (node?: RawVersionSpriteNode) => ({
    frontDefault: node?.front_default || null,
    backDefault: node?.back_default || null,
    frontShiny: node?.front_shiny || null,
    backShiny: node?.back_shiny || null,
    frontFemale: node?.front_female || null,
    backFemale: node?.back_female || null,
    frontShinyFemale: node?.front_shiny_female || null,
    backShinyFemale: node?.back_shiny_female || null,
    icon: node?.icons?.front_default || null,
  });

  const detail: PokemonDetail = {
    id: pokemon.id,
    speciesId,
    name: pokemon.name,
    displayName: formatName(pokemon.name),
    genus,
    types,
    heightDecimeters: pokemon.height,
    weightHectograms: pokemon.weight,
    baseExperience: pokemon.base_experience,
    stats,
    abilities,
    moves,
    sprites: {
      scarletViolet: mapVersionSet(svRaw),
      showdown: mapVersionSet(sdRaw),
      officialArtwork:
        pokemon.sprites?.other?.['official-artwork']?.front_default || getArtworkUrl(pokemon.id),
      officialArtworkShiny:
        pokemon.sprites?.other?.['official-artwork']?.front_shiny || getShinyArtworkUrl(pokemon.id),
      homeDefault: homeRaw?.front_default || getHomeSpriteUrl(pokemon.id, false),
      homeShiny: homeRaw?.front_shiny || getHomeSpriteUrl(pokemon.id, true),
      homeFemale: homeRaw?.front_female || null,
      homeShinyFemale: homeRaw?.front_shiny_female || null,
      frontDefault: pokemon.sprites?.front_default || getClassicSpriteUrl(pokemon.id, false, false),
      frontShiny: pokemon.sprites?.front_shiny || getClassicSpriteUrl(pokemon.id, false, true),
      backDefault: pokemon.sprites?.back_default || getClassicSpriteUrl(pokemon.id, true, false),
      backShiny: pokemon.sprites?.back_shiny || getClassicSpriteUrl(pokemon.id, true, true),
    },
    cryUrl: pokemon.cries?.latest || pokemon.cries?.legacy || null,
    flavorTexts,
    habitat: species?.habitat?.name ? formatName(species.habitat.name) : 'Unknown',
    growthRate: species?.growth_rate?.name ? formatName(species.growth_rate.name) : 'Unknown',
    captureRate: species?.capture_rate ?? 45,
    baseHappiness: species?.base_happiness ?? 50,
    eggGroups: (species?.egg_groups || []).map((g) => formatName(g.name)),
    genderRate: species?.gender_rate ?? 4,
    isLegendary: species?.is_legendary ?? false,
    isMythical: species?.is_mythical ?? false,
    isBaby: species?.is_baby ?? false,
    color: species?.color?.name || 'red',
    shape: species?.shape?.name || 'upright',
    generation: getGenerationForId(speciesId),
    evolutionChain,
    varieties,
    heldItems: (pokemon.held_items || []).map((h) => formatName(h.item.name)),
  };

  detailCache.set(pokemon.id, detail);
  detailCache.set(pokemon.name.toLowerCase(), detail);
  detailCache.set(key, detail);

  return detail;
}

export function playPokemonCry(cryUrl: string | null, fallbackFn?: () => void): void {
  if (!cryUrl) {
    fallbackFn?.();
    return;
  }
  try {
    const audio = new Audio(cryUrl);
    audio.volume = 0.45;
    audio.play().catch(() => {
      fallbackFn?.();
    });
  } catch {
    fallbackFn?.();
  }
}
