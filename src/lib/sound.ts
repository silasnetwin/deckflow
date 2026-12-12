export type DeckSound = "click" | "success" | "error";

let ctx: AudioContext | null = null;
let enabled = true;
let loaded = false;

function loadEnabled() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  const raw = window.localStorage.getItem("deckflow:sound");
  if (raw === "off") enabled = false;
  if (raw === "on") enabled = true;
}

export function isSoundEnabled(): boolean {
  loadEnabled();
  return enabled;
}

export function setSoundEnabled(value: boolean) {
  enabled = value;
  loaded = true;
  if (typeof window !== "undefined") {
    window.localStorage.setItem("deckflow:sound", value ? "on" : "off");
  }
}

export function toggleSoundEnabled(): boolean {
  setSoundEnabled(!isSoundEnabled());
  return enabled;
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(
  context: AudioContext,
  opts: {
    freq: number;
    endFreq?: number;
    type?: OscillatorType;
    duration: number;
    gain: number;
    when?: number;
    attack?: number;
    release?: number;
  },
) {
  const when = opts.when ?? context.currentTime;
  const attack = opts.attack ?? 0.005;
  const release = opts.release ?? Math.max(0.02, opts.duration * 0.35);
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(opts.freq, when);
  if (opts.endFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.endFreq), when + opts.duration);
  }
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(opts.gain, when + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + opts.duration);
  osc.connect(gain);
  gain.connect(context.destination);
  osc.start(when);
  osc.stop(when + opts.duration + release);
}

function noiseBurst(context: AudioContext, duration: number, gainValue: number, when?: number) {
  const start = when ?? context.currentTime;
  const bufferSize = Math.max(1, Math.floor(context.sampleRate * duration));
  const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    // quick decaying noise for a mechanical click
    const t = i / bufferSize;
    data[i] = (Math.random() * 2 - 1) * (1 - t) * (1 - t);
  }
  const source = context.createBufferSource();
  source.buffer = buffer;

  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2200, start);
  filter.Q.setValueAtTime(0.9, start);

  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(context.destination);
  source.start(start);
  source.stop(start + duration + 0.02);
}

export function playDeckSound(kind: DeckSound) {
  if (!isSoundEnabled()) return;
  const context = getCtx();
  if (!context) return;

  const now = context.currentTime;

  if (kind === "click") {
    // Mechanical click: short noise burst + low thock
    noiseBurst(context, 0.032, 0.22, now);
    tone(context, { freq: 180, endFreq: 90, type: "triangle", duration: 0.045, gain: 0.12, when: now, attack: 0.001 });
    tone(context, { freq: 2200, endFreq: 900, type: "square", duration: 0.012, gain: 0.015, when: now, attack: 0.001 });
    return;
  }

  if (kind === "success") {
    // Soft confirmation: two quick ascending blips
    tone(context, { freq: 660, endFreq: 880, type: "sine", duration: 0.07, gain: 0.06, when: now, attack: 0.003 });
    tone(context, { freq: 990, endFreq: 1320, type: "sine", duration: 0.09, gain: 0.055, when: now + 0.06, attack: 0.003 });
    return;
  }

  if (kind === "error") {
    // Soft error: low descending tone
    tone(context, { freq: 220, endFreq: 110, type: "triangle", duration: 0.14, gain: 0.07, when: now, attack: 0.004 });
    tone(context, { freq: 140, endFreq: 70, type: "sine", duration: 0.16, gain: 0.04, when: now + 0.02, attack: 0.004 });
  }
}
