import { G, W, H, GY, Cam, applyCam, blurLayer, grade, bars, BAR, mood, clamp, lerp, ease, prog, S, hash, rgba, Mood } from './core';
import { Env, frozen, flash } from './fx';
import { SETS } from './sets';
import { CAST, Outfit, Pose, PoseKey, Keys, poseAt, at, breathe, blinkAt, drawFigure, bigFace, solve, drawSkeleton, POSES } from './figure';

export type Num = number | ((t: number, e: Env) => number);
export const mv = (a: number, b: number, t0: number, t1: number, f: (x: number) => number = ease.inOut): Num => (t) => lerp(a, b, f(prog(t, t0, t1)));
export const num = (n: Num | undefined, t: number, e: Env, d = 0): number => (n === undefined ? d : typeof n === 'number' ? n : n(t, e));

export interface CharSpec {
  c: string | Outfit;
  x: Num; y?: Num; s?: number; f?: 1 | -1;
  pose?: Keys<PoseKey>; expr?: Keys<string>;
  up?: Num; rot?: Num; alpha?: Num;
  big?: { r: number; tilt?: Num };
  draw?: (g: G, J: ReturnType<typeof solve>, e: Env) => void;
  skel?: { color?: string; glow?: string; thick?: Num; hl?: string; highlight?: string[]; ghost?: string; pulse?: Num; ghostOnly?: boolean };
  blink?: number; still?: boolean; seed?: number; rim?: boolean; shadow?: boolean; blur?: number;
}
export interface ShotSpec {
  d: number;
  set?: string; setO?: any; mood?: string;
  cam?: { x?: [number, number]; y?: [number, number]; z?: [number, number]; r?: [number, number]; shake?: [number, number, number]; fy?: (t: number) => number };
  bars?: keyof typeof BAR;
  in?: 'cut' | 'flash' | 'dip' | 'fade' | 'whip';
  chars?: CharSpec[];
  bg?: (g: G, e: Env) => void;
  fg?: (g: G, e: Env) => void;
  blurFg?: (g: G, e: Env) => void;
  ui?: (g: G, e: Env) => void;
  raw?: (g: G, e: Env) => void;
  veil?: number; tint?: string; freeze?: boolean; blurBg?: number;
  rim?: [number, number];
  sfx?: [number, string][];
  noGrade?: boolean;
}
export interface Shot { id: string; start: number; end: number; spec: ShotSpec; idx: number }

export function buildTimeline(list: [string, ShotSpec][]): Shot[] {
  let t = 0;
  return list.map(([id, spec], idx) => {
    const s: Shot = { id, start: t, end: t + spec.d, spec, idx };
    t += spec.d;
    return s;
  });
}

function camAt(spec: ShotSpec, idx: number, t: number, d: number): Cam {
  const u = ease.inOut(clamp(t / d));
  const c = spec.cam || {};
  const dir = idx % 2 ? -1 : 1;
  const pr = (p: [number, number] | undefined, def: [number, number]) => lerp((p || def)[0], (p || def)[1], u);
  let x = pr(c.x, [-24 * dir, 24 * dir]), y = pr(c.y, [0, 0]);
  if (c.fy) y = c.fy(t);
  const z = pr(c.z, [1, 1.05]), r = pr(c.r, [0, 0]);
  if (c.shake) {
    const [amp, t0, t1] = c.shake;
    if (t >= t0 && t <= t1) {
      const k = 1 - prog(t, t0, t1);
      x += (hash(Math.floor(t * 60)) - 0.5) * amp * k * 2;
      y += (hash(Math.floor(t * 60) + 50) - 0.5) * amp * k * 2;
    }
  }
  return { x, y, z, r };
}

function drawChar(g: G, c: CharSpec, e: Env, rim: [number, number], M: Mood) {
  const t = e.t;
  const outfit: Outfit = typeof c.c === 'string' ? CAST[c.c] || {} : c.c;
  const expr = at(c.expr ?? 'neutral', t);
  const x = num(c.x, t, e), y = num(c.y, t, e, GY);
  const blink = blinkAt(t, c.seed ?? (typeof c.c === 'string' ? c.c.length * 3 : 1), 2.7 + ((c.seed ?? 1) % 5) * 0.4);
  const alpha = c.alpha !== undefined ? num(c.alpha, t, e) : undefined;
  const rimO = c.rim === false ? undefined : { color: M.rim, dir: rim };
  if (c.big) {
    g.save();
    if (alpha !== undefined) g.globalAlpha *= alpha;
    bigFace(g, { x, y, r: c.big.r, outfit, expr, blink, f: c.f ?? 1, rim: rimO, tilt: num(c.big.tilt, t, e) });
    g.restore();
    return;
  }
  const raw = poseAt(c.pose ?? 'stand', t);
  const dyn = typeof c.pose === 'string' && /^(walk|run)/.test(c.pose);
  let pose: Pose = c.still || dyn ? { ...raw } : breathe(raw, t, c.seed ?? 0);
  if (c.up !== undefined) pose = { ...pose, up: pose.up + num(c.up, t, e) };
  if (c.rot !== undefined) pose = { ...pose, rot: pose.rot + num(c.rot, t, e) };
  const run = () => {
    if (c.skel) {
      const size = (outfit.size ?? 1) * (outfit.kid ? 0.74 : 1) * (c.s ?? 1);
      const J = solve(pose);
      if (!c.skel.ghostOnly) {
        drawFigure(g, { x, y, s: c.s, f: c.f, pose, outfit: { ...outfit, hat: 'none' }, expr: 'blank', ghost: c.skel.ghost || 'rgba(110,190,255,0.22)', shadow: false });
      } else {
        drawFigure(g, { x, y, s: c.s, f: c.f, pose, outfit, ghost: c.skel.ghost || 'rgba(110,190,255,0.22)', shadow: false });
      }
      g.save(); g.translate(x, y); g.scale(size * (c.f ?? 1), size);
      drawSkeleton(g, J, { color: c.skel.color, glow: c.skel.glow || '#7fd8ff', thick: num(c.skel.thick, t, e, 1), hl: c.skel.hl, highlight: c.skel.highlight, pulse: num(c.skel.pulse, t, e, 0) });
      g.restore();
      return;
    }
    drawFigure(g, { x, y, s: c.s, f: c.f, pose, outfit, expr, blink, rim: rimO, shadow: c.shadow, alpha }, c.draw ? (J) => c.draw!(g, J, e) : undefined);
  };
  if (c.blur) { g.save(); (g as any).filter = `blur(${c.blur}px)`; run(); g.restore(); } else run();
}

export const FPS = 24;
export function renderFrame(g: G, shots: Shot[], T: number, frame: number, scale = 1) {
  let shot = shots[shots.length - 1];
  for (const s of shots) if (T >= s.start && T < s.end) { shot = s; break; }
  const spec = shot.spec;
  const prev = shots[shot.idx - 1], next = shots[shot.idx + 1];
  const t = clamp(T - shot.start, 0, spec.d), d = spec.d;
  const M = mood(spec.mood || 'dusk');
  const cam = camAt(spec, shot.idx, t, d);
  const e: Env = { t, u: t / d, T, d, cam, M, frame };
  g.save();
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  // whip transition
  let whip = 0;
  if (spec.in === 'whip') whip = 1 - prog(t, 0, 0.35);
  g.save();
  if (whip > 0) g.translate(-ease.in(whip) * 420, 0);
  if (spec.raw) {
    spec.raw(g, e);
  } else {
    g.save();
    applyCam(g, cam);
    const setFn = spec.set ? SETS[spec.set] : undefined;
    g.save();
    if (spec.blurBg) (g as any).filter = `blur(${spec.blurBg}px)`;
    if (setFn) setFn(g, e, spec.setO || {});
    spec.bg?.(g, e);
    g.restore();
    const rim = spec.rim || [-1, -0.3];
    for (const c of spec.chars || []) drawChar(g, c, e, rim, M);
    spec.fg?.(g, e);
    if (spec.blurFg) blurLayer(g, 13, cam, 1.6, () => spec.blurFg!(g, e));
    g.restore();
  }
  g.restore();
  if (whip > 0) {
    g.save(); g.globalAlpha = whip * 0.6; g.strokeStyle = '#fff'; g.lineWidth = 3;
    for (let i = 0; i < 24; i++) { const y = hash(i + 3) * H; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.restore();
  }
  if (spec.veil) { g.fillStyle = `rgba(6,4,16,${spec.veil})`; g.fillRect(0, 0, W, H); }
  if (spec.tint) { g.fillStyle = spec.tint; g.fillRect(0, 0, W, H); }
  if (spec.freeze) { g.fillStyle = 'rgba(120,180,255,0.16)'; g.fillRect(0, 0, W, H); frozen(g, t, { n: 70, seed: shot.idx }); }
  spec.ui?.(g, e);
  if (!spec.noGrade) grade(g, frame);
  // bars
  const cur = BAR[spec.bars || 'wide'];
  const pb = prev ? BAR[prev.spec.bars || 'wide'] : cur;
  bars(g, lerp(pb, cur, ease.inOut(prog(t, 0, 0.45))));
  // transitions
  let black = 0, white = 0;
  if (spec.in === 'dip') black = 1 - prog(t, 0, 0.7);
  if (spec.in === 'fade') black = 1 - prog(t, 0, 0.5);
  if (spec.in === 'flash') white = 1 - prog(t, 0, 0.5);
  if (!prev && spec.in !== 'cut') black = Math.max(black, 1 - prog(t, 0, 1.2));
  if (next && (next.spec.in === 'dip' || next.spec.in === 'fade')) black = Math.max(black, prog(t, d - (next.spec.in === 'dip' ? 0.6 : 0.4), d));
  if (!next) black = Math.max(black, prog(t, d - 2.2, d));
  if (black > 0) { g.fillStyle = `rgba(0,0,0,${black})`; g.fillRect(0, 0, W, H); }
  flash(g, ease.out(white));
  g.restore();
  void S; void rgba; void POSES;
}
