let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      audioCtx = new Ctor();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.1,
  delay = 0,
): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore autoplay errors
  }
}

export function playPokeSound(): void {
  playTone(520, 780, 0.09, 'sine', 0.11);
  playTone(760, 620, 0.08, 'triangle', 0.06, 0.07);
}

export function playWiggleSound(): void {
  playTone(440, 660, 0.07, 'sine', 0.08, 0);
  playTone(620, 480, 0.07, 'sine', 0.08, 0.07);
  playTone(500, 760, 0.09, 'sine', 0.08, 0.14);
}

export function playJumpSound(): void {
  playTone(260, 820, 0.18, 'triangle', 0.1);
}

export function playSpinSound(): void {
  playTone(320, 640, 0.12, 'sine', 0.08, 0);
  playTone(480, 960, 0.14, 'sine', 0.08, 0.09);
}

export function playBurstSound(): void {
  playTone(220, 880, 0.22, 'sawtooth', 0.05, 0);
  playTone(660, 1320, 0.25, 'triangle', 0.07, 0.06);
}

export function playShinySound(): void {
  const notes = [880, 1175, 1397, 1760];
  notes.forEach((n, i) => {
    playTone(n, n * 1.03, 0.22, 'sine', 0.07, i * 0.055);
  });
}

export function playSelectSound(): void {
  playTone(580, 840, 0.06, 'sine', 0.06);
}
