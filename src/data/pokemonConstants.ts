import type { PokemonListItem, PokemonTypeName } from '../types/pokemon';

export const TOTAL_POKEMON = 1025;

export interface GenerationInfo {
  id: number;
  label: string;
  shortLabel: string;
  region: string;
  start: number;
  end: number;
}

export const GENERATIONS: GenerationInfo[] = [
  { id: 0, label: 'All Regions', shortLabel: 'All', region: 'National', start: 1, end: TOTAL_POKEMON },
  { id: 1, label: 'Gen I · Kanto', shortLabel: 'Gen I', region: 'Kanto', start: 1, end: 151 },
  { id: 2, label: 'Gen II · Johto', shortLabel: 'Gen II', region: 'Johto', start: 152, end: 251 },
  { id: 3, label: 'Gen III · Hoenn', shortLabel: 'Gen III', region: 'Hoenn', start: 252, end: 386 },
  { id: 4, label: 'Gen IV · Sinnoh', shortLabel: 'Gen IV', region: 'Sinnoh', start: 387, end: 493 },
  { id: 5, label: 'Gen V · Unova', shortLabel: 'Gen V', region: 'Unova', start: 494, end: 649 },
  { id: 6, label: 'Gen VI · Kalos', shortLabel: 'Gen VI', region: 'Kalos', start: 650, end: 721 },
  { id: 7, label: 'Gen VII · Alola', shortLabel: 'Gen VII', region: 'Alola', start: 722, end: 809 },
  { id: 8, label: 'Gen VIII · Galar', shortLabel: 'Gen VIII', region: 'Galar', start: 810, end: 905 },
  { id: 9, label: 'Gen IX · Paldea', shortLabel: 'Gen IX', region: 'Paldea', start: 906, end: TOTAL_POKEMON },
];

export const ALL_TYPES: PokemonTypeName[] = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
];

export interface TypePaletteEntry {
  label: string;
  hex: string;
  darkHex: string;
  accentHex: string;
  glowHex: string;
}

export const TYPE_COLORS: Record<PokemonTypeName, TypePaletteEntry> = {
  normal: { label: 'Normal', hex: '#8a8a77', darkHex: '#5e5e50', accentHex: '#c8c8b8', glowHex: '#d6d6c8' },
  fire: { label: 'Fire', hex: '#ea580c', darkHex: '#9a3412', accentHex: '#fdba74', glowHex: '#ff7a2f' },
  water: { label: 'Water', hex: '#2563eb', darkHex: '#1e3a8a', accentHex: '#93c5fd', glowHex: '#4f9eff' },
  electric: { label: 'Electric', hex: '#eab308', darkHex: '#854d0e', accentHex: '#fef08a', glowHex: '#ffe14d' },
  grass: { label: 'Grass', hex: '#16a34a', darkHex: '#14532d', accentHex: '#86efac', glowHex: '#4ade80' },
  ice: { label: 'Ice', hex: '#06b6d4', darkHex: '#164e63', accentHex: '#a5f3fc', glowHex: '#67e8f9' },
  fighting: { label: 'Fighting', hex: '#c2410c', darkHex: '#7c2d12', accentHex: '#fdba74', glowHex: '#f97316' },
  poison: { label: 'Poison', hex: '#9333ea', darkHex: '#581c87', accentHex: '#d8b4fe', glowHex: '#c084fc' },
  ground: { label: 'Ground', hex: '#b45309', darkHex: '#78350f', accentHex: '#fcd34d', glowHex: '#d97706' },
  flying: { label: 'Flying', hex: '#4f46e5', darkHex: '#312e81', accentHex: '#a5b4fc', glowHex: '#818cf8' },
  psychic: { label: 'Psychic', hex: '#db2777', darkHex: '#831843', accentHex: '#f9a8d4', glowHex: '#f472b6' },
  bug: { label: 'Bug', hex: '#65a30d', darkHex: '#365314', accentHex: '#bef264', glowHex: '#a3e635' },
  rock: { label: 'Rock', hex: '#78716c', darkHex: '#44403c', accentHex: '#d6d3d1', glowHex: '#a8a29e' },
  ghost: { label: 'Ghost', hex: '#6d28d9', darkHex: '#3b0764', accentHex: '#c4b5fd', glowHex: '#8b5cf6' },
  dragon: { label: 'Dragon', hex: '#4338ca', darkHex: '#1e1b4b', accentHex: '#a5b4fc', glowHex: '#6366f1' },
  dark: { label: 'Dark', hex: '#3f3f46', darkHex: '#18181b', accentHex: '#a1a1aa', glowHex: '#71717a' },
  steel: { label: 'Steel', hex: '#64748b', darkHex: '#334155', accentHex: '#cbd5e1', glowHex: '#94a3b8' },
  fairy: { label: 'Fairy', hex: '#ec4899', darkHex: '#9d174d', accentHex: '#fbcfe8', glowHex: '#f472b6' },
};

// Offensive multiplier: TYPE_CHART[attacker][defender] (omitted entries = 1)
export const TYPE_CHART: Record<PokemonTypeName, Partial<Record<PokemonTypeName, number>>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

export const POKEMON_SPECIES_COLOR_HEX: Record<string, string> = {
  black: '#2c2f36',
  blue: '#3b82f6',
  brown: '#9a6338',
  gray: '#7c8594',
  green: '#2da44e',
  pink: '#ec6fa7',
  purple: '#8250df',
  red: '#d93d3d',
  white: '#e8edf2',
  yellow: '#f2c12e',
};

// Instant first-paint starter catalog before PokéAPI returns all 1,025 entries
export const SEED_POKEMON_LIST: PokemonListItem[] = [
  { id: 1, name: 'bulbasaur', generation: 1, types: ['grass', 'poison'] },
  { id: 2, name: 'ivysaur', generation: 1, types: ['grass', 'poison'] },
  { id: 3, name: 'venusaur', generation: 1, types: ['grass', 'poison'] },
  { id: 4, name: 'charmander', generation: 1, types: ['fire'] },
  { id: 5, name: 'charmeleon', generation: 1, types: ['fire'] },
  { id: 6, name: 'charizard', generation: 1, types: ['fire', 'flying'] },
  { id: 7, name: 'squirtle', generation: 1, types: ['water'] },
  { id: 8, name: 'wartortle', generation: 1, types: ['water'] },
  { id: 9, name: 'blastoise', generation: 1, types: ['water'] },
  { id: 25, name: 'pikachu', generation: 1, types: ['electric'] },
  { id: 26, name: 'raichu', generation: 1, types: ['electric'] },
  { id: 39, name: 'jigglypuff', generation: 1, types: ['normal', 'fairy'] },
  { id: 52, name: 'meowth', generation: 1, types: ['normal'] },
  { id: 54, name: 'psyduck', generation: 1, types: ['water'] },
  { id: 59, name: 'arcanine', generation: 1, types: ['fire'] },
  { id: 94, name: 'gengar', generation: 1, types: ['ghost', 'poison'] },
  { id: 131, name: 'lapras', generation: 1, types: ['water', 'ice'] },
  { id: 133, name: 'eevee', generation: 1, types: ['normal'] },
  { id: 143, name: 'snorlax', generation: 1, types: ['normal'] },
  { id: 149, name: 'dragonite', generation: 1, types: ['dragon', 'flying'] },
  { id: 150, name: 'mewtwo', generation: 1, types: ['psychic'] },
  { id: 151, name: 'mew', generation: 1, types: ['psychic'] },
  { id: 197, name: 'umbreon', generation: 2, types: ['dark'] },
  { id: 249, name: 'lugia', generation: 2, types: ['psychic', 'flying'] },
  { id: 282, name: 'gardevoir', generation: 3, types: ['psychic', 'fairy'] },
  { id: 384, name: 'rayquaza', generation: 3, types: ['dragon', 'flying'] },
  { id: 448, name: 'lucario', generation: 4, types: ['fighting', 'steel'] },
  { id: 445, name: 'garchomp', generation: 4, types: ['dragon', 'ground'] },
  { id: 658, name: 'greninja', generation: 6, types: ['water', 'dark'] },
  { id: 700, name: 'sylveon', generation: 6, types: ['fairy'] },
  { id: 778, name: 'mimikyu-disguised', generation: 7, types: ['ghost', 'fairy'] },
  { id: 887, name: 'dragapult', generation: 8, types: ['dragon', 'ghost'] },
  { id: 906, name: 'sprigatito', generation: 9, types: ['grass'] },
  { id: 909, name: 'fuecoco', generation: 9, types: ['fire'] },
  { id: 912, name: 'quaxly', generation: 9, types: ['water'] },
  { id: 959, name: 'tinkaton', generation: 9, types: ['fairy', 'steel'] },
];

export const REACTION_MESSAGES: Record<string, string[]> = {
  poke: ['Hey! That tickles!', 'Bounced right back!', 'Ready for adventure!', 'Noticed your touch!'],
  wiggle: ['Happy wiggle!', 'Excited shakes!', 'So wiggly!', 'Having a blast!'],
  jump: ['Big leap!', 'Hopped in the air!', 'Landing stuck!', 'Full of energy!'],
  spin: ['Dizzy spin!', '360° showcase!', 'Showing off!', 'Look at that form!'],
  burst: ['Elemental surge!', 'Power radiating!', 'Energy unleashed!', 'Aura flaring!'],
  shiny: ['Sparkle shimmer!', 'Palette swapped!', 'Rare shiny luster!', 'Collector finish!'],
};
