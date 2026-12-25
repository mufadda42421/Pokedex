import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowUp,
  ChevronDown,
  ChevronUp,
  FlipHorizontal2,
  RotateCw,
  Sparkles,
  Volume2,
  Waves,
  Zap,
} from 'lucide-react';
import { REACTION_MESSAGES, TYPE_COLORS } from '../data/pokemonConstants';
import { playPokemonCry } from '../services/pokeapi';
import {
  playBurstSound,
  playJumpSound,
  playPokeSound,
  playShinySound,
  playSpinSound,
  playWiggleSound,
} from '../services/soundFx';
import type { FigureActionType, PokemonDetail, SpriteSourceMode } from '../types/pokemon';
import {
  formatDexNumber,
  getSpriteSourceLabel,
  hasFemaleSprite,
  resolveSpriteUrl,
} from '../utils/pokedex';

interface PokemonSpriteStageProps {
  pokemon: PokemonDetail;
  isShiny: boolean;
  onToggleShiny: () => void;
}

interface BurstParticle {
  id: number;
  dx: string;
  dy: string;
  size: number;
  color: string;
  shape: 'circle' | 'diamond';
}

const SOURCE_OPTIONS: { id: SpriteSourceMode; label: string }[] = [
  { id: 'sv', label: 'Scarlet & Violet' },
  { id: 'showdown', label: 'Showdown' },
  { id: 'home', label: 'HOME' },
  { id: 'artwork', label: 'Artwork' },
];

export function PokemonSpriteStage({
  pokemon,
  isShiny,
  onToggleShiny,
}: PokemonSpriteStageProps) {
  const [source, setSource] = useState<SpriteSourceMode>('sv');
  const [showBack, setShowBack] = useState(false);
  const [isFemale, setIsFemale] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgErrored, setImgErrored] = useState(false);

  const [activeAnim, setActiveAnim] = useState<{ kind: FigureActionType; seq: number } | null>(null);
  const [reaction, setReaction] = useState<string | null>(null);
  const [interactionCount, setInteractionCount] = useState(0);
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const animTimerRef = useRef<number | null>(null);
  const reactionTimerRef = useRef<number | null>(null);
  const particleTimerRef = useRef<number | null>(null);
  const particleSeqRef = useRef(0);
  const wiggleTrackerRef = useRef<{ lastX: number; lastDir: number; changes: number; lastTime: number }>({
    lastX: 0,
    lastDir: 0,
    changes: 0,
    lastTime: 0,
  });

  const primaryType = pokemon.types[0] || 'normal';
  const secondaryType = pokemon.types[1] || primaryType;
  const primaryPalette = TYPE_COLORS[primaryType];
  const secondaryPalette = TYPE_COLORS[secondaryType];

  const femaleAvailable = useMemo(
    () =>
      hasFemaleSprite(pokemon.sprites, source) ||
      hasFemaleSprite(pokemon.sprites, 'sv') ||
      hasFemaleSprite(pokemon.sprites, 'showdown') ||
      hasFemaleSprite(pokemon.sprites, 'home'),
    [pokemon.sprites, source],
  );

  // Reset per-Pokémon interaction flags when switching entries
  useEffect(() => {
    setShowBack(false);
    setIsFemale(false);
    setActiveAnim(null);
    setReaction(null);
    setImgErrored(false);
    setTilt({ rx: 0, ry: 0, active: false });
  }, [pokemon.id]);

  // Resolved URL follows official Scarlet & Violet -> Showdown -> HOME -> Official Artwork fallback chain
  const resolved = useMemo(
    () =>
      resolveSpriteUrl(pokemon.sprites, {
        source,
        back: showBack,
        shiny: isShiny,
        female: isFemale && femaleAvailable,
      }),
    [pokemon.sprites, source, showBack, isShiny, isFemale, femaleAvailable],
  );

  const displayUrl = imgErrored ? pokemon.sprites.officialArtwork : resolved.url;

  useEffect(() => {
    setImgLoaded(false);
    setImgErrored(false);
  }, [resolved.url]);

  useEffect(() => {
    return () => {
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      if (particleTimerRef.current) window.clearTimeout(particleTimerRef.current);
    };
  }, []);

  const spawnBurst = useCallback(
    (count: number, overrideColor?: string) => {
      const next: BurstParticle[] = [];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const dist = 70 + Math.random() * 115;
        const color =
          overrideColor ||
          (i % 2 === 0 ? primaryPalette.glowHex : secondaryPalette.accentHex);
        next.push({
          id: ++particleSeqRef.current,
          dx: `${Math.round(Math.cos(angle) * dist)}px`,
          dy: `${Math.round(Math.sin(angle) * dist - 14)}px`,
          size: i % 3 === 0 ? 11 : 7,
          color,
          shape: i % 2 === 0 ? 'diamond' : 'circle',
        });
      }
      setParticles(next);
      if (particleTimerRef.current) window.clearTimeout(particleTimerRef.current);
      particleTimerRef.current = window.setTimeout(() => setParticles([]), 760);
    },
    [primaryPalette.glowHex, secondaryPalette.accentHex],
  );

  const triggerAction = useCallback(
    (kind: FigureActionType) => {
      const pool = REACTION_MESSAGES[kind] || REACTION_MESSAGES.poke;
      const message = pool[Math.floor(Math.random() * pool.length)];

      setActiveAnim((prev) => ({ kind, seq: (prev?.seq ?? 0) + 1 }));
      setReaction(message);
      setInteractionCount((c) => c + 1);

      if (kind === 'poke') {
        playPokeSound();
        spawnBurst(10);
      } else if (kind === 'wiggle') {
        playWiggleSound();
        spawnBurst(12);
      } else if (kind === 'jump') {
        playJumpSound();
        spawnBurst(10);
      } else if (kind === 'spin') {
        playSpinSound();
        spawnBurst(14);
      } else if (kind === 'burst') {
        playBurstSound();
        spawnBurst(24);
      } else if (kind === 'shiny') {
        playShinySound();
        spawnBurst(20, '#fde047');
      }

      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
      animTimerRef.current = window.setTimeout(() => setActiveAnim(null), 740);

      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      reactionTimerRef.current = window.setTimeout(() => setReaction(null), 2100);
    },
    [spawnBurst],
  );

  // Keyboard shortcut: H toggles control dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setControlsOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleShinyToggle = () => {
    onToggleShiny();
    triggerAction('shiny');
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt({
      rx: Math.max(-10, Math.min(10, -ny * 9)),
      ry: Math.max(-14, Math.min(14, nx * 12)),
      active: true,
    });

    // Rapid horizontal back-and-forth pointer wiggle triggers happy shake
    const now = performance.now();
    const tracker = wiggleTrackerRef.current;
    if (now - tracker.lastTime > 450) {
      tracker.changes = 0;
      tracker.lastDir = 0;
    }
    const dx = e.clientX - tracker.lastX;
    if (Math.abs(dx) > 10) {
      const dir = Math.sign(dx);
      if (tracker.lastDir !== 0 && dir !== tracker.lastDir) {
        tracker.changes += 1;
        if (tracker.changes >= 4 && activeAnim?.kind !== 'wiggle') {
          tracker.changes = 0;
          triggerAction('wiggle');
        }
      }
      tracker.lastDir = dir;
      tracker.lastX = e.clientX;
      tracker.lastTime = now;
    }
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  const animClass = activeAnim
    ? activeAnim.kind === 'shiny'
      ? 'anim-sprite-burst'
      : `anim-sprite-${activeAnim.kind}`
    : '';

  const stageLabel = imgErrored
    ? 'Artwork'
    : resolved.isFallback
      ? `Fallback · ${getSpriteSourceLabel(resolved.resolvedSource)}`
      : getSpriteSourceLabel(resolved.resolvedSource);

  const isShowdown = !imgErrored && resolved.resolvedSource === 'showdown';
  const isPixelArt = isShowdown;

  return (
    <div
      data-testid="pokemon-sprite-stage"
      data-sprite-source={imgErrored ? 'artwork' : resolved.resolvedSource}
      data-facing={resolved.isBackView ? 'back' : 'front'}
      data-shiny={String(isShiny)}
      data-interaction-count={String(interactionCount)}
      className="relative h-[520px] w-full overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0d1526] select-none sm:h-[580px]"
    >
      {/* Type-tinted atmospheric gradient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(62% 54% at 50% 42%, ${primaryPalette.glowHex}30 0%, ${secondaryPalette.hex}18 46%, rgba(13,21,38,0) 78%), linear-gradient(180deg, #0e172a 0%, #0a101d 100%)`,
        }}
      />

      {/* Subtle architectural concentric ring ticks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[42%] h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06] sm:h-[360px] sm:w-[360px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[42%] h-[215px] w-[215px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.05] sm:h-[270px] sm:w-[270px]"
      />

      {/* Top-Left Readout */}
      <div className="pointer-events-none absolute left-4 top-3.5 z-20 flex items-center gap-2 text-xs text-slate-300">
        <span className="font-mono font-semibold tabular-nums text-slate-100">
          {formatDexNumber(pokemon.speciesId)}
        </span>
        <span aria-hidden="true" className="text-slate-600">·</span>
        <span className="font-medium text-slate-300">{stageLabel}</span>
        {isShiny ? (
          <>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="font-semibold text-amber-300">Shiny</span>
          </>
        ) : null}
      </div>

      {/* Top-Right Compact Controls Toggle */}
      <button
        type="button"
        onClick={() => setControlsOpen((v) => !v)}
        aria-expanded={controlsOpen}
        aria-label={controlsOpen ? 'Hide sprite controls' : 'Show sprite controls'}
        className="absolute right-3 top-2.5 z-20 inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900/90 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:bg-slate-800"
      >
        <span>{controlsOpen ? 'Hide' : 'Controls'}</span>
        {controlsOpen ? (
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>

      {/* Reaction Toast on Poke / Wiggle / Action */}
      {reaction ? (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute left-1/2 top-11 z-20 -translate-x-1/2 rounded-md border border-slate-700/80 bg-slate-950/90 px-3 py-1 text-xs font-medium text-white shadow-lg"
        >
          {reaction}
        </div>
      ) : null}

      {/* Interactive Sprite Arena */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center pb-24 pt-10 sm:pb-16"
      >
        {/* Perspective Display Stage */}
        <div
          className="relative flex h-[270px] w-[270px] items-center justify-center sm:h-[340px] sm:w-[340px]"
          style={{
            transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: tilt.active ? 'transform 120ms ease-out' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Elemental Particle Burst Layer */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
            {particles.map((p) => (
              <span
                key={p.id}
                className="anim-particle absolute left-1/2 top-1/2"
                style={
                  {
                    '--dx': p.dx,
                    '--dy': p.dy,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    backgroundColor: p.color,
                    borderRadius: p.shape === 'circle' ? '9999px' : '2px',
                    boxShadow: `0 0 12px ${p.color}`,
                  } as CSSProperties
                }
              />
            ))}
          </div>

          {/* Ground Contact Shadow under Sprite */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-1/2 h-6 w-40 -translate-x-1/2 rounded-[50%] blur-md sm:w-48"
            style={{ background: 'rgba(0, 0, 0, 0.58)' }}
          />

          {/* Clickable / Wiggleable Official Sprite */}
          <button
            type="button"
            onClick={() => triggerAction('poke')}
            onDoubleClick={(e) => {
              e.stopPropagation();
              triggerAction('jump');
            }}
            aria-label={`Interact with ${pokemon.displayName} sprite. Click to poke, double-click to jump, or wiggle cursor over it.`}
            className="group relative flex h-full w-full cursor-pointer items-end justify-center pb-3 focus-visible:rounded-2xl"
          >
            {!imgLoaded ? (
              <div
                aria-hidden="true"
                className="absolute inset-x-10 bottom-10 top-10 animate-pulse rounded-full bg-white/[0.04]"
              />
            ) : null}

            <div
              key={activeAnim ? `${activeAnim.kind}-${activeAnim.seq}` : 'idle'}
              className={`relative flex h-full w-full items-end justify-center ${animClass || 'anim-sprite-idle'}`}
            >
              <img
                src={displayUrl}
                alt={`${pokemon.displayName}${isShiny ? ' Shiny' : ''}${resolved.isBackView ? ' back' : ''} ${stageLabel} sprite`}
                referrerPolicy="no-referrer"
                draggable={false}
                onLoad={() => setImgLoaded(true)}
                onError={() => {
                  if (!imgErrored && displayUrl !== pokemon.sprites.officialArtwork) {
                    setImgErrored(true);
                  } else {
                    setImgLoaded(true);
                  }
                }}
                style={isPixelArt ? { imageRendering: 'pixelated' } : undefined}
                className={`object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)] transition-opacity duration-200 ${
                  isShowdown
                    ? 'h-[175px] w-auto max-w-[230px] sm:h-[210px] sm:max-w-[270px]'
                    : 'max-h-[245px] max-w-[255px] sm:max-h-[305px] sm:max-w-[315px]'
                } ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
              />
            </div>
          </button>
        </div>

        {/* Sleek Pure-CSS Display Pedestal */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative -mt-6 flex flex-col items-center"
        >
          <div
            className="h-9 w-60 rounded-[50%] border sm:w-72"
            style={{
              background: `radial-gradient(ellipse at 50% 40%, ${primaryPalette.glowHex}2c 0%, rgba(15,23,42,0.92) 72%)`,
              borderColor: `${primaryPalette.accentHex}45`,
              boxShadow: `0 12px 30px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.14)`,
            }}
          />
          <span className="-mt-6 font-mono text-[10px] font-medium tracking-[0.14em] uppercase text-slate-300/90">
            {pokemon.displayName}
          </span>
        </div>

        {/* Subtle interaction hint when dock is hidden */}
        {!controlsOpen ? (
          <p className="mt-5 text-xs text-slate-400">
            Tap sprite to poke · Double-tap to jump · Wiggle cursor to shake
          </p>
        ) : null}
      </div>

      {/* Collapsible Bottom Control Dock (single row on desktop, neat 2-row wrap on mobile) */}
      {controlsOpen ? (
        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-20 flex justify-center sm:inset-x-3 sm:bottom-3">
          <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-xl border border-slate-700/80 bg-[#0b1220]/95 p-1.5 shadow-xl sm:flex-nowrap">
            <DockButton label="Wiggle" icon={<Waves className="h-3.5 w-3.5" />} onClick={() => triggerAction('wiggle')} />
            <DockButton label="Jump" icon={<ArrowUp className="h-3.5 w-3.5" />} onClick={() => triggerAction('jump')} />
            <DockButton label="Spin" icon={<RotateCw className="h-3.5 w-3.5" />} onClick={() => triggerAction('spin')} />
            <DockButton label="Burst" icon={<Zap className="h-3.5 w-3.5" />} onClick={() => triggerAction('burst')} />

            <span aria-hidden="true" className="mx-0.5 hidden h-5 w-px shrink-0 bg-slate-700/80 sm:block" />

            <DockButton
              label={showBack ? 'Back' : 'Front'}
              icon={<FlipHorizontal2 className="h-3.5 w-3.5" />}
              active={showBack}
              onClick={() => setShowBack((v) => !v)}
            />
            <DockButton
              label="Shiny"
              icon={<Sparkles className="h-3.5 w-3.5" />}
              active={isShiny}
              onClick={handleShinyToggle}
            />
            {femaleAvailable ? (
              <DockButton
                label={isFemale ? '♀' : '♂'}
                icon={null}
                active={isFemale}
                labelClassName="text-sm font-semibold leading-none"
                ariaLabel={isFemale ? 'Switch to male sprite' : 'Switch to female sprite'}
                onClick={() => setIsFemale((v) => !v)}
              />
            ) : null}
            <DockButton
              label="Cry"
              icon={<Volume2 className="h-3.5 w-3.5" />}
              onClick={() => {
                playPokemonCry(pokemon.cryUrl, playWiggleSound);
                triggerAction('poke');
              }}
            />

            <span aria-hidden="true" className="mx-0.5 hidden h-5 w-px shrink-0 bg-slate-700/80 sm:block" />

            <select
              aria-label="Sprite source"
              value={source}
              onChange={(e) => setSource(e.target.value as SpriteSourceMode)}
              className="shrink-0 whitespace-nowrap rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] font-medium text-slate-100 focus:border-[#dc0a2d] focus:outline-none"
            >
              {SOURCE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}
    </div>
  );
}

interface DockButtonProps {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  labelClassName?: string;
  ariaLabel?: string;
  onClick: () => void;
}

function DockButton({ label, icon, active = false, labelClassName = '', ariaLabel, onClick }: DockButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={active || undefined}
      className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
        active
          ? 'bg-[#dc0a2d] text-white'
          : 'text-slate-200 hover:bg-slate-800 hover:text-white'
      }`}
    >
      {icon}
      <span className={labelClassName}>{label}</span>
    </button>
  );
}
