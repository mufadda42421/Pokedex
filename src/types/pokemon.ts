export type PokemonTypeName =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export interface PokemonListItem {
  id: number;
  name: string;
  generation: number;
  types?: PokemonTypeName[];
}

export interface PokemonStatEntry {
  key: 'hp' | 'attack' | 'defense' | 'special-attack' | 'special-defense' | 'speed';
  label: string;
  shortLabel: string;
  value: number;
}

export interface PokemonAbilityEntry {
  name: string;
  rawName: string;
  isHidden: boolean;
  url: string;
  shortEffect?: string;
}

export interface PokemonMoveEntry {
  name: string;
  rawName: string;
  method: 'level-up' | 'machine' | 'egg' | 'tutor' | 'other';
  level: number;
  versionGroup: string;
}

export interface PokemonVariety {
  name: string;
  label: string;
  isDefault: boolean;
  pokemonId: number;
}

export interface PokemonFlavorEntry {
  version: string;
  text: string;
}

export interface EvolutionStageNode {
  id: number;
  name: string;
  triggerText: string;
  evolvesFromId: number | null;
  stageIndex: number;
}

export interface VersionSpriteSet {
  frontDefault: string | null;
  backDefault: string | null;
  frontShiny: string | null;
  backShiny: string | null;
  frontFemale: string | null;
  backFemale: string | null;
  frontShinyFemale: string | null;
  backShinyFemale: string | null;
  icon: string | null;
}

export interface PokemonSprites {
  scarletViolet: VersionSpriteSet;
  showdown: VersionSpriteSet;
  officialArtwork: string;
  officialArtworkShiny: string;
  homeDefault: string;
  homeShiny: string;
  homeFemale: string | null;
  homeShinyFemale: string | null;
  frontDefault: string;
  frontShiny: string;
  backDefault: string;
  backShiny: string;
}

export interface PokemonDetail {
  id: number;
  speciesId: number;
  name: string;
  displayName: string;
  genus: string;
  types: PokemonTypeName[];
  heightDecimeters: number;
  weightHectograms: number;
  baseExperience: number | null;
  stats: PokemonStatEntry[];
  abilities: PokemonAbilityEntry[];
  moves: PokemonMoveEntry[];
  sprites: PokemonSprites;
  cryUrl: string | null;
  flavorTexts: PokemonFlavorEntry[];
  habitat: string;
  growthRate: string;
  captureRate: number;
  baseHappiness: number;
  eggGroups: string[];
  genderRate: number; // -1 genderless, 0..8 eighths female
  isLegendary: boolean;
  isMythical: boolean;
  isBaby: boolean;
  color: string;
  shape: string;
  generation: number;
  evolutionChain: EvolutionStageNode[];
  varieties: PokemonVariety[];
  heldItems: string[];
}

export interface DefenseMatchup {
  quadWeak: PokemonTypeName[];
  weak: PokemonTypeName[];
  neutral: PokemonTypeName[];
  resist: PokemonTypeName[];
  quadResist: PokemonTypeName[];
  immune: PokemonTypeName[];
}

export interface OffenseMatchup {
  superEffective: PokemonTypeName[];
  notVeryEffective: PokemonTypeName[];
  noEffect: PokemonTypeName[];
}

export type ActiveView = 'catalog' | 'detail' | 'types' | 'compare' | 'favorites';

export type SortOption = 'id-asc' | 'id-desc' | 'name-asc' | 'name-desc';

export type SpriteSourceMode = 'sv' | 'showdown' | 'home' | 'artwork';

export type FigureActionType = 'wiggle' | 'jump' | 'spin' | 'burst' | 'shiny' | 'poke';
