import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcStatAtLevel,
  calculateBaseStatTotal,
  computeTypeDefenses,
  computeTypeOffense,
  describeEvolutionDetail,
  filterAndSortPokemon,
  formatDexNumber,
  formatHeight,
  formatName,
  formatWeight,
  getGenerationForId,
  hasBackSprite,
  hasFemaleSprite,
  parseEvolutionChain,
  pickVersionSprite,
  resolveSpriteUrl,
} from './pokedex';
import type { PokemonSprites, VersionSpriteSet } from '../types/pokemon';

test('formatDexNumber pads to 4 digits', () => {
  assert.equal(formatDexNumber(1), '#0001');
  assert.equal(formatDexNumber(25), '#0025');
  assert.equal(formatDexNumber(151), '#0151');
  assert.equal(formatDexNumber(1025), '#1025');
});

test('formatName handles special Pokémon punctuation', () => {
  assert.equal(formatName('pikachu'), 'Pikachu');
  assert.equal(formatName('mr-mime'), 'Mr. Mime');
  assert.equal(formatName('ho-oh'), 'Ho-Oh');
  assert.equal(formatName('roaring-moon'), 'Roaring Moon');
});

test('formatHeight and formatWeight convert metric and imperial accurately', () => {
  assert.equal(formatHeight(7), '0.7 m (2\'04")');
  assert.equal(formatWeight(60), '6.0 kg (13.2 lbs)');
  assert.equal(formatHeight(17), '1.7 m (5\'07")');
});

test('calculateBaseStatTotal sums all 6 stats', () => {
  const bst = calculateBaseStatTotal([
    { key: 'hp', label: 'HP', shortLabel: 'HP', value: 35 },
    { key: 'attack', label: 'Attack', shortLabel: 'Atk', value: 55 },
    { key: 'defense', label: 'Defense', shortLabel: 'Def', value: 40 },
    { key: 'special-attack', label: 'Sp. Atk', shortLabel: 'SpA', value: 50 },
    { key: 'special-defense', label: 'Sp. Def', shortLabel: 'SpD', value: 50 },
    { key: 'speed', label: 'Speed', shortLabel: 'Spe', value: 90 },
  ]);
  assert.equal(bst, 320);
});

test('calcStatAtLevel matches main-series Pokémon formulas', () => {
  // Lv 100 Pikachu base HP 35, 31 IV, 0 EV -> 211
  assert.equal(calcStatAtLevel(35, true, 100, 31, 0), 211);
  // Lv 100 Shedinja base HP 1 -> always 1
  assert.equal(calcStatAtLevel(1, true, 100, 31, 252), 1);
  // Lv 100 Garchomp base Atk 130, 31 IV, 252 EV, adamant (1.1) -> 394
  assert.equal(calcStatAtLevel(130, false, 100, 31, 252, 1.1), 394);
});

test('computeTypeDefenses handles 4x weakness, 0.25x resistance, and immunity', () => {
  // Charizard (Fire/Flying): 4x weak to Rock, immune to Ground
  const charDef = computeTypeDefenses(['fire', 'flying']);
  assert.ok(charDef.quadWeak.includes('rock'));
  assert.ok(charDef.immune.includes('ground'));
  assert.ok(charDef.quadResist.includes('bug'));
  assert.ok(charDef.quadResist.includes('grass'));

  // Gengar (Ghost/Poison): immune to Normal & Fighting
  const gengarDef = computeTypeDefenses(['ghost', 'poison']);
  assert.ok(gengarDef.immune.includes('normal'));
  assert.ok(gengarDef.immune.includes('fighting'));
  assert.ok(gengarDef.quadResist.includes('bug'));
});

test('computeTypeOffense returns correct super effective and no-effect lists', () => {
  const electricOff = computeTypeOffense('electric');
  assert.deepEqual(electricOff.superEffective.sort(), ['flying', 'water']);
  assert.deepEqual(electricOff.noEffect, ['ground']);
});

test('getGenerationForId classifies all 9 generations', () => {
  assert.equal(getGenerationForId(1), 1);
  assert.equal(getGenerationForId(151), 1);
  assert.equal(getGenerationForId(152), 2);
  assert.equal(getGenerationForId(448), 4);
  assert.equal(getGenerationForId(1025), 9);
});

test('filterAndSortPokemon searches by name, dex id, generation, and sorts', () => {
  const list = [
    { id: 1, name: 'bulbasaur', generation: 1, types: ['grass' as const, 'poison' as const] },
    { id: 6, name: 'charizard', generation: 1, types: ['fire' as const, 'flying' as const] },
    { id: 25, name: 'pikachu', generation: 1, types: ['electric' as const] },
    { id: 448, name: 'lucario', generation: 4, types: ['fighting' as const, 'steel' as const] },
  ];
  assert.deepEqual(
    filterAndSortPokemon(list, { query: 'char', generation: 0, typeFilter: 'all', sort: 'id-asc' }).map((p) => p.id),
    [6],
  );
  assert.deepEqual(
    filterAndSortPokemon(list, { query: '#25', generation: 0, typeFilter: 'all', sort: 'id-asc' }).map((p) => p.id),
    [25],
  );
  assert.deepEqual(
    filterAndSortPokemon(list, { query: '', generation: 4, typeFilter: 'all', sort: 'id-asc' }).map((p) => p.id),
    [448],
  );
  assert.deepEqual(
    filterAndSortPokemon(list, { query: '', generation: 1, typeFilter: 'all', sort: 'name-asc' }).map((p) => p.name),
    ['bulbasaur', 'charizard', 'pikachu'],
  );
});

test('parseEvolutionChain flattens branching evolution tree accurately', () => {
  const raw = {
    species: { name: 'eevee', url: 'https://pokeapi.co/api/v2/pokemon-species/133/' },
    evolution_details: [],
    evolves_to: [
      {
        species: { name: 'vaporeon', url: 'https://pokeapi.co/api/v2/pokemon-species/134/' },
        evolution_details: [{ trigger: { name: 'use-item' }, item: { name: 'water-stone' } }],
        evolves_to: [],
      },
      {
        species: { name: 'umbreon', url: 'https://pokeapi.co/api/v2/pokemon-species/197/' },
        evolution_details: [{ trigger: { name: 'level-up' }, min_happiness: 160, time_of_day: 'night' }],
        evolves_to: [],
      },
    ],
  };
  const stages = parseEvolutionChain(raw);
  assert.equal(stages.length, 3);
  assert.equal(stages[0].name, 'eevee');
  assert.equal(stages[1].triggerText, 'Water Stone');
  assert.equal(stages[2].triggerText, 'Friendship 160+ (night)');
  assert.equal(describeEvolutionDetail([{ trigger: { name: 'level-up' }, min_level: 16 }]), 'Lv. 16');
});

const EMPTY_SET: VersionSpriteSet = {
  frontDefault: null,
  backDefault: null,
  frontShiny: null,
  backShiny: null,
  frontFemale: null,
  backFemale: null,
  frontShinyFemale: null,
  backShinyFemale: null,
  icon: null,
};

const PIKACHU_SV: VersionSpriteSet = {
  frontDefault: 'https://example.com/sv/25.webp',
  backDefault: 'https://example.com/sv/back/25.webp',
  frontShiny: 'https://example.com/sv/shiny/25.webp',
  backShiny: 'https://example.com/sv/back/shiny/25.webp',
  frontFemale: 'https://example.com/sv/female/25.webp',
  backFemale: 'https://example.com/sv/back/female/25.webp',
  frontShinyFemale: 'https://example.com/sv/shiny/female/25.webp',
  backShinyFemale: 'https://example.com/sv/back/shiny/female/25.webp',
  icon: 'https://example.com/sv/icons/25.png',
};

const SHOWDOWN_SET: VersionSpriteSet = {
  frontDefault: 'https://example.com/sd/504.gif',
  backDefault: 'https://example.com/sd/back/504.gif',
  frontShiny: 'https://example.com/sd/shiny/504.gif',
  backShiny: 'https://example.com/sd/back/shiny/504.gif',
  frontFemale: null,
  backFemale: null,
  frontShinyFemale: null,
  backShinyFemale: null,
  icon: null,
};

function makeSprites(sv: VersionSpriteSet, sd: VersionSpriteSet = SHOWDOWN_SET): PokemonSprites {
  return {
    scarletViolet: sv,
    showdown: sd,
    officialArtwork: 'https://example.com/art/x.png',
    officialArtworkShiny: 'https://example.com/art/shiny/x.png',
    homeDefault: 'https://example.com/home/x.png',
    homeShiny: 'https://example.com/home/shiny/x.png',
    homeFemale: null,
    homeShinyFemale: null,
    frontDefault: 'https://example.com/classic/x.png',
    frontShiny: 'https://example.com/classic/shiny/x.png',
    backDefault: 'https://example.com/classic/back/x.png',
    backShiny: 'https://example.com/classic/back/shiny/x.png',
  };
}

test('pickVersionSprite selects shiny, back, and female Scarlet & Violet variants', () => {
  assert.equal(pickVersionSprite(PIKACHU_SV, { back: false, shiny: false, female: false }), PIKACHU_SV.frontDefault);
  assert.equal(pickVersionSprite(PIKACHU_SV, { back: true, shiny: false, female: false }), PIKACHU_SV.backDefault);
  assert.equal(pickVersionSprite(PIKACHU_SV, { back: false, shiny: true, female: false }), PIKACHU_SV.frontShiny);
  assert.equal(pickVersionSprite(PIKACHU_SV, { back: true, shiny: true, female: true }), PIKACHU_SV.backShinyFemale);
  assert.equal(pickVersionSprite(EMPTY_SET, { back: false, shiny: false, female: false }), null);
});

test('resolveSpriteUrl prefers Scarlet & Violet when available and marks non-fallback', () => {
  const sprites = makeSprites(PIKACHU_SV);
  const res = resolveSpriteUrl(sprites, { source: 'sv', back: false, shiny: false, female: false });
  assert.equal(res.url, PIKACHU_SV.frontDefault);
  assert.equal(res.resolvedSource, 'sv');
  assert.equal(res.isFallback, false);
  assert.equal(res.isBackView, false);

  const backShinyFemale = resolveSpriteUrl(sprites, { source: 'sv', back: true, shiny: true, female: true });
  assert.equal(backShinyFemale.url, PIKACHU_SV.backShinyFemale);
  assert.equal(backShinyFemale.resolvedSource, 'sv');
  assert.equal(backShinyFemale.isFallback, false);
  assert.equal(backShinyFemale.isBackView, true);

  assert.equal(hasFemaleSprite(sprites, 'sv'), true);
  assert.equal(hasBackSprite(sprites, 'sv'), true);
});

test('resolveSpriteUrl gracefully falls back when Scarlet & Violet sprites are null (e.g. Patrat)', () => {
  const patrat = makeSprites(EMPTY_SET, SHOWDOWN_SET);
  const res = resolveSpriteUrl(patrat, { source: 'sv', back: false, shiny: false, female: false });
  assert.equal(res.url, SHOWDOWN_SET.frontDefault);
  assert.equal(res.resolvedSource, 'showdown');
  assert.equal(res.isFallback, true);

  const patratNoSd = makeSprites(EMPTY_SET, EMPTY_SET);
  const homeRes = resolveSpriteUrl(patratNoSd, { source: 'sv', back: false, shiny: true, female: false });
  assert.equal(homeRes.url, patratNoSd.homeShiny);
  assert.equal(homeRes.resolvedSource, 'home');
  assert.equal(homeRes.isFallback, true);
  assert.equal(hasFemaleSprite(patrat, 'sv'), false);
});

