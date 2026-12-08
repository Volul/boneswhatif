// Tiny procedural soundtrack + SFX (WebAudio). No samples, no voiceover.
import { SFX_EVENTS, moodAt } from '../story';

type Mood = { root: number; scale: number[]; prog: number[]; bpm: number; arp: boolean; pulse: number; pad: number; type: OscillatorType };
const MOODS: Record<string, Mood> = {
  calm: { root: 57, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 3, 4], bpm: 64, arp: false, pulse: 0, pad: 0.05, type: 'sine' },
  wonder: { root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3], bpm: 84, arp: true, pulse: 0, pad: 0.04, type: 'triangle' },
  playful: { root: 62, scale: [0, 2, 4, 7, 9], prog: [0, 3, 4, 0], bpm: 112, arp: true, pulse: 0.25, pad: 0.03, type: 'triangle' },
  tension: { root: 50, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 0, 5, 4], bpm: 92, arp: false, pulse: 0.5, pad: 0.05, type: 'sawtooth' },
  epic: { root: 48, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 6, 4], bpm: 124, arp: true, pulse: 0.8, pad: 0.06, type: 'sawtooth' },
  sad: { root: 55, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 2, 4], bpm: 58, arp: false, pulse: 0, pad: 0.05, type: 'sine' },
  hopeful: { root: 60, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4], bpm: 76, arp: true, pulse: 0, pad: 0.05, type: 'triangle' },
};
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export class SoundEngine {
  ctx: AudioContext | null = null;
  master!: GainNode;
  dest!: MediaStreamAudioDestinationNode;
  noise!: AudioBuffer;
  muted = false;
  active = false;
  private nextT = 0;
  private beat = 0;
  private sfxIdx = 0;
  private lastT = 0;
  private startCtx = 0;
  private startT = 0;

  init() {
    if (this.ctx) return;
    const C = (window as any).AudioContext || (window as any).webkitAudioContext;
    this.ctx = new C();
    const c = this.ctx!;
    this.master = c.createGain(); this.master.gain.value = 0.8;
    this.dest = c.createMediaStreamDestination();
    const comp = c.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(c.destination); comp.connect(this.dest);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  setMuted(m: boolean) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.8; }
  start(T: number) {
    this.init();
    this.ctx!.resume();
    this.active = true;
    this.seek(T);
  }
  stop() { this.active = false; }
  seek(T: number) {
    if (!this.ctx) return;
    this.sfxIdx = SFX_EVENTS.findIndex((e) => e.T >= T);
    if (this.sfxIdx < 0) this.sfxIdx = SFX_EVENTS.length;
    this.lastT = T; this.startT = T; this.startCtx = this.ctx.currentTime;
    this.nextT = this.ctx.currentTime + 0.05; this.beat = 0;
  }
  /** call every frame while playing at 1x */
  tick(T: number, rate = 1) {
    if (!this.ctx || !this.active) return;
    const c = this.ctx;
    if (rate !== 1) { this.lastT = T; return; }
    if (Math.abs(T - this.lastT) > 0.5) this.seek(T);
    while (this.sfxIdx < SFX_EVENTS.length && SFX_EVENTS[this.sfxIdx].T <= T) {
      const ev = SFX_EVENTS[this.sfxIdx++];
      if (T - ev.T < 0.3) this.sfx(ev.name, c.currentTime + 0.01);
    }
    this.lastT = T;
    while (this.nextT < c.currentTime + 0.3) {
      const vt = T + (this.nextT - c.currentTime);
      this.music(moodAt(vt), this.nextT);
      this.nextT += 60 / MOODS[moodAt(vt)].bpm;
    }
  }

  // ---- synth primitives ----
  private tone(f: number, t: number, dur: number, type: OscillatorType, vol: number, slide = 0, attack = 0.01, lp = 0) {
    const c = this.ctx!;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node: AudioNode = o;
    if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
    node.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  private nz(t: number, dur: number, type: BiquadFilterType, f0: number, f1: number, vol: number, attack = 0.005) {
    const c = this.ctx!;
    const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    fl.Q.value = 1.2;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(this.master);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  private music(mood: string, t: number) {
    const m = MOODS[mood];
    const bar = Math.floor(this.beat / 4), b = this.beat % 4;
    const deg = m.prog[bar % m.prog.length];
    const note = (d: number, oct = 0) => m.root + 12 * Math.floor(d / m.scale.length) + m.scale[((d % m.scale.length) + m.scale.length) % m.scale.length] + 12 * oct;
    const beatDur = 60 / m.bpm;
    if (b === 0) {
      [0, 2, 4].forEach((k, i) => this.tone(mtof(note(deg + k, 0)), t, beatDur * 4.2, m.type, m.pad * (i ? 0.7 : 1), 0, 0.6, 900));
      this.tone(mtof(note(deg, -1)), t, beatDur * 3.8, 'sine', 0.09, 0, 0.05);
    }
    if (m.pulse && (b === 0 || b === 2 || m.pulse > 0.6)) this.tone(90, t, 0.22, 'sine', 0.16 * m.pulse + 0.04, 40);
    if (m.pulse > 0.6 && b % 2 === 1) this.nz(t, 0.06, 'highpass', 6000, 6000, 0.03);
    if (m.arp) {
      const seq = [0, 2, 4, 2, 5, 4, 2, 4];
      [0, 1].forEach((h) => this.tone(mtof(note(deg + seq[(this.beat * 2 + h) % 8], 1)), t + h * beatDur * 0.5, beatDur * 0.9, 'triangle', 0.035, 0, 0.01, 2400));
    }
    this.beat++;
  }
  sfx(name: string, t: number) {
    const T = (f: number, d: number, type: OscillatorType, v: number, s = 0) => this.tone(f, t, d, type, v, s);
    switch (name) {
      case 'impact': T(120, 0.7, 'sine', 0.6, 30); this.nz(t, 0.5, 'lowpass', 1800, 80, 0.5); break;
      case 'thud': T(100, 0.3, 'sine', 0.45, 40); this.nz(t, 0.15, 'lowpass', 600, 100, 0.25); break;
      case 'thump': T(70, 0.4, 'sine', 0.4, 35); break;
      case 'hit': this.nz(t, 0.2, 'bandpass', 900, 200, 0.4); break;
      case 'crack': this.nz(t, 0.18, 'highpass', 3000, 1200, 0.5); this.nz(t + 0.06, 0.12, 'bandpass', 2000, 800, 0.4); break;
      case 'snap': this.nz(t, 0.08, 'highpass', 5000, 2000, 0.55); T(900, 0.1, 'square', 0.12, 200); break;
      case 'shatter': for (let i = 0; i < 6; i++) this.nz(t + i * 0.03, 0.2, 'highpass', 4000 + i * 400, 1500, 0.28); this.nz(t, 0.4, 'lowpass', 1500, 100, 0.3); break;
      case 'whoosh': this.nz(t, 0.7, 'bandpass', 300, 3000, 0.3, 0.3); break;
      case 'riser': this.nz(t, 2.4, 'bandpass', 200, 5000, 0.18, 2.0); T(120, 2.4, 'sawtooth', 0.06, 900); break;
      case 'blip': case 'pop': T(880, 0.12, 'sine', 0.2, 1500); break;
      case 'tick': T(1800, 0.04, 'square', 0.06); break;
      case 'beep': T(1000, 0.18, 'sine', 0.12); break;
      case 'heart': T(60, 0.15, 'sine', 0.5, 40); this.tone(60, t + 0.22, 0.15, 'sine', 0.35, 40); break;
      case 'freeze': T(1400, 1.2, 'sine', 0.12, 300); this.nz(t, 0.5, 'highpass', 6000, 3000, 0.1); break;
      case 'shimmer': [0, 4, 7, 12].forEach((k, i) => this.tone(mtof(72 + k), t + i * 0.06, 1.4, 'sine', 0.08)); break;
      case 'stinger': [0, 7, 12].forEach((k) => this.tone(mtof(48 + k), t, 2, 'sawtooth', 0.09, 0, 0.02, 1200)); break;
      case 'cheer': case 'crowd': this.nz(t, 1.6, 'bandpass', 800, 1400, 0.16, 0.4); break;
      case 'clap': this.nz(t, 0.08, 'bandpass', 1500, 1500, 0.4); break;
      case 'splash': this.nz(t, 0.7, 'lowpass', 4000, 300, 0.4); break;
      case 'clang': T(420, 0.9, 'square', 0.12, 380); T(650, 0.9, 'triangle', 0.1, 600); this.nz(t, 0.1, 'highpass', 3000, 3000, 0.2); break;
      case 'door': T(150, 0.4, 'sine', 0.3, 60); break;
      case 'saw': this.nz(t, 1.6, 'bandpass', 2400, 2000, 0.2, 0.1); T(220, 1.6, 'sawtooth', 0.05); break;
      case 'scrape': this.nz(t, 1.2, 'bandpass', 1200, 400, 0.2); break;
      case 'crash': this.nz(t, 0.6, 'bandpass', 1200, 300, 0.4); T(180, 0.4, 'square', 0.1, 60); break;
      case 'wind': case 'night': this.nz(t, 3, 'lowpass', 500, 900, 0.07, 1.2); break;
      case 'hum': T(110, 3, 'sine', 0.06); break;
      case 'bike': case 'run': this.nz(t, 1.2, 'bandpass', 600, 700, 0.06); break;
      case 'counter': for (let i = 0; i < 14; i++) this.tone(900 + i * 60, t + i * 0.18, 0.05, 'square', 0.04); break;
      default: T(660, 0.1, 'sine', 0.1);
    }
  }
}
export const sound = new SoundEngine();
