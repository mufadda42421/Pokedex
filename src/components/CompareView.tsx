import { useEffect, useState } from 'react';
import { TYPE_COLORS } from '../data/pokemonConstants';
import { fetchPokemonDetail } from '../services/pokeapi';
import type { PokemonDetail, PokemonListItem } from '../types/pokemon';
import {
  calculateBaseStatTotal,
  formatDexNumber,
  formatHeight,
  formatName,
  formatWeight,
} from '../utils/pokedex';
import { PokemonArtwork } from './PokemonArtwork';

interface CompareViewProps {
  catalog: PokemonListItem[];
  initialLeftId: number;
  initialRightId: number;
  onInspect: (id: number) => void;
}

export function CompareView({
  catalog,
  initialLeftId,
  initialRightId,
  onInspect,
}: CompareViewProps) {
  const [leftId, setLeftId] = useState(initialLeftId);
  const [rightId, setRightId] = useState(initialRightId);
  const [left, setLeft] = useState<PokemonDetail | null>(null);
  const [right, setRight] = useState<PokemonDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLeftId(initialLeftId);
  }, [initialLeftId]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([fetchPokemonDetail(leftId), fetchPokemonDetail(rightId)])
      .then(([l, r]) => {
        if (!cancelled) {
          setLeft(l);
          setRight(r);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [leftId, rightId]);

  const leftBst = left ? calculateBaseStatTotal(left.stats) : 0;
  const rightBst = right ? calculateBaseStatTotal(right.stats) : 0;

  return (
    <main className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Compare Pokémon
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Pick any two Pokémon to compare base stats, typing, height, and weight side by side.
        </p>
      </div>

      {/* Picker Row */}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">
          <span>First Pokémon</span>
          <select
            value={leftId}
            onChange={(e) => setLeftId(Number(e.target.value))}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900"
          >
            {catalog.map((p) => (
              <option key={p.id} value={p.id}>
                {formatDexNumber(p.id)} · {formatName(p.name)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">
          <span>Second Pokémon</span>
          <select
            value={rightId}
            onChange={(e) => setRightId(Number(e.target.value))}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900"
          >
            {catalog.map((p) => (
              <option key={p.id} value={p.id}>
                {formatDexNumber(p.id)} · {formatName(p.name)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && (!left || !right) ? (
        <div className="mt-8 h-96 animate-pulse rounded-2xl bg-white" />
      ) : left && right ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          {/* Header Portraits */}
          <div className="grid grid-cols-2 gap-6 border-b border-slate-100 pb-6">
            {[left, right].map((p) => (
              <div key={p.id} className="flex flex-col items-center text-center">
                <button
                  type="button"
                  onClick={() => onInspect(p.speciesId)}
                  className="group h-36 w-36 rounded-xl bg-slate-50 p-3 transition-transform hover:scale-105"
                >
                  <PokemonArtwork src={p.sprites.officialArtwork} alt={p.displayName} id={p.id} />
                </button>
                <span className="mt-3 font-mono text-xs tabular-nums text-slate-500">
                  {formatDexNumber(p.speciesId)}
                </span>
                <button
                  type="button"
                  onClick={() => onInspect(p.speciesId)}
                  className="font-display text-xl font-bold text-slate-900 hover:text-[#dc0a2d]"
                >
                  {p.displayName}
                </button>
                <div className="mt-1.5 flex gap-1.5">
                  {p.types.map((t) => (
                    <span
                      key={t}
                      style={{ backgroundColor: TYPE_COLORS[t].hex }}
                      className="rounded px-2.5 py-0.5 text-xs font-semibold text-white"
                    >
                      {TYPE_COLORS[t].label}
                    </span>
                  ))}
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  {formatHeight(p.heightDecimeters)} · {formatWeight(p.weightHectograms)}
                </div>
              </div>
            ))}
          </div>

          {/* Stat Bars Comparison */}
          <div className="mt-6 space-y-4">
            {left.stats.map((ls, i) => {
              const rs = right.stats[i];
              const max = Math.max(160, ls.value, rs.value);
              const lWin = ls.value > rs.value;
              const rWin = rs.value > ls.value;
              return (
                <div key={ls.key} className="grid grid-cols-[1fr_76px_1fr] items-center gap-3">
                  <div className="flex items-center justify-end gap-2">
                    <span className={`font-mono text-sm tabular-nums ${lWin ? 'font-bold text-slate-900' : 'text-slate-500'}`}>
                      {ls.value}
                    </span>
                    <div className="flex h-3 w-full max-w-[260px] justify-end overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(ls.value / max) * 100}%`,
                          backgroundColor: lWin ? '#dc0a2d' : '#94a3b8',
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-center text-xs font-semibold text-slate-600">
                    {ls.shortLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-full max-w-[260px] overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(rs.value / max) * 100}%`,
                          backgroundColor: rWin ? '#2563eb' : '#94a3b8',
                        }}
                      />
                    </div>
                    <span className={`font-mono text-sm tabular-nums ${rWin ? 'font-bold text-slate-900' : 'text-slate-500'}`}>
                      {rs.value}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* BST Summary */}
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 font-mono text-sm tabular-nums">
              <span className={leftBst >= rightBst ? 'font-bold text-[#dc0a2d]' : 'text-slate-600'}>
                Total {leftBst}
              </span>
              <span className="font-sans text-xs font-medium text-slate-500">
                {leftBst === rightBst
                  ? 'Even total'
                  : `${leftBst > rightBst ? left.displayName : right.displayName} +${Math.abs(leftBst - rightBst)}`}
              </span>
              <span className={rightBst >= leftBst ? 'font-bold text-[#2563eb]' : 'text-slate-600'}>
                Total {rightBst}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
