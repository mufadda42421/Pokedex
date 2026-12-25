import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ALL_TYPES, TYPE_CHART, TYPE_COLORS } from '../data/pokemonConstants';
import type { PokemonTypeName } from '../types/pokemon';
import { computeTypeDefenses, computeTypeOffense } from '../utils/pokedex';

interface TypesViewProps {
  onBrowseType: (type: PokemonTypeName) => void;
}

export function TypesView({ onBrowseType }: TypesViewProps) {
  const [selected, setSelected] = useState<PokemonTypeName>('fire');
  const offense = computeTypeOffense(selected);
  const defense = computeTypeDefenses([selected]);

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Type Chart
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Select any type to inspect its offensive and defensive matchups across all 18 elements.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onBrowseType(selected)}
          style={{ backgroundColor: TYPE_COLORS[selected].hex }}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          <span>Browse {TYPE_COLORS[selected].label} Pokémon</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Type Selector Grid */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
        {ALL_TYPES.map((t) => {
          const isActive = t === selected;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setSelected(t)}
              style={{ backgroundColor: TYPE_COLORS[t].hex }}
              className={`rounded-lg px-3 py-2.5 text-xs font-semibold text-white transition-transform ${
                isActive ? 'ring-2 ring-slate-900 ring-offset-2' : 'opacity-85 hover:opacity-100'
              }`}
            >
              {TYPE_COLORS[t].label}
            </button>
          );
        })}
      </div>

      {/* Offense / Defense Breakdown */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-slate-900">
            {TYPE_COLORS[selected].label} Attacking
          </h2>
          <div className="mt-4 space-y-4">
            <TypeGroup label="Super Effective (2×)" items={offense.superEffective} onPick={setSelected} />
            <TypeGroup label="Not Very Effective (½×)" items={offense.notVeryEffective} onPick={setSelected} />
            <TypeGroup label="No Effect (0×)" items={offense.noEffect} onPick={setSelected} />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-slate-900">
            {TYPE_COLORS[selected].label} Defending
          </h2>
          <div className="mt-4 space-y-4">
            <TypeGroup label="Weak Against (2×)" items={defense.weak} onPick={setSelected} />
            <TypeGroup label="Resists (½×)" items={defense.resist} onPick={setSelected} />
            <TypeGroup label="Immune To (0×)" items={defense.immune} onPick={setSelected} />
          </div>
        </section>
      </div>

      {/* Full 18×18 Matrix */}
      <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            Full 18×18 Effectiveness Matrix
          </h2>
          <p className="text-xs text-slate-500">Rows attack · Columns defend</p>
        </div>
        <div className="overflow-x-auto p-4">
          <table className="w-full border-collapse text-center font-mono text-[11px] tabular-nums">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-white p-1.5 text-left font-sans text-xs font-medium text-slate-500">
                  Atk \ Def
                </th>
                {ALL_TYPES.map((def) => (
                  <th key={def} className="p-1">
                    <span
                      style={{ backgroundColor: TYPE_COLORS[def].hex }}
                      className="inline-block w-9 rounded py-1 font-sans text-[10px] font-semibold text-white"
                    >
                      {TYPE_COLORS[def].label.slice(0, 3)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ALL_TYPES.map((atk) => (
                <tr key={atk} className={atk === selected ? 'bg-slate-50' : ''}>
                  <th className="sticky left-0 z-10 bg-white p-1 pr-2 text-left">
                    <button
                      type="button"
                      onClick={() => setSelected(atk)}
                      style={{ backgroundColor: TYPE_COLORS[atk].hex }}
                      className="w-16 rounded px-2 py-1 text-left font-sans text-[11px] font-semibold text-white"
                    >
                      {TYPE_COLORS[atk].label}
                    </button>
                  </th>
                  {ALL_TYPES.map((def) => {
                    const m = TYPE_CHART[atk][def] ?? 1;
                    let cellClass = 'text-slate-300';
                    let label = '·';
                    if (m === 2) {
                      cellClass = 'bg-emerald-100 font-bold text-emerald-800';
                      label = '2';
                    } else if (m === 0.5) {
                      cellClass = 'bg-rose-100 font-semibold text-rose-800';
                      label = '½';
                    } else if (m === 0) {
                      cellClass = 'bg-slate-900 font-bold text-white';
                      label = '0';
                    }
                    return (
                      <td key={def} className="p-0.5">
                        <div className={`mx-auto flex h-7 w-9 items-center justify-center rounded ${cellClass}`}>
                          {label}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function TypeGroup({
  label,
  items,
  onPick,
}: {
  label: string;
  items: PokemonTypeName[];
  onPick: (t: PokemonTypeName) => void;
}) {
  return (
    <div>
      <div className="text-xs font-medium text-slate-500">{label}</div>
      {items.length === 0 ? (
        <p className="mt-1 text-sm text-slate-400">None</p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {items.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onPick(t)}
              style={{ backgroundColor: TYPE_COLORS[t].hex }}
              className="rounded px-2.5 py-1 text-xs font-semibold text-white hover:opacity-85"
            >
              {TYPE_COLORS[t].label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
