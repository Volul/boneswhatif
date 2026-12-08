import { G, S, line, circle, clamp, lerp, ease, shade, rgba, glow, hash, poly } from './core';

export type V2 = [number, number];
export interface Pose {
  up: number; hy?: number; rot: number; lean: number; head: number;
  na: V2; fa: V2; nl: V2; fl: V2;
}
const P = (o: Partial<Pose>): Pose => ({ up: 0, rot: 0, lean: 0, head: 0, na: [8, 10], fa: [-6, 8], nl: [3, 0], fl: [-3, 0], ...o });

export const POSES: Record<string, Pose> = {
  stand: P({}),
  relaxed: P({ na: [4, 6], fa: [-4, 6], lean: -1 }),
  point: P({ na: [88, 4], lean: 2 }),
  pointUp: P({ na: [150, 6] }),
  pointDown: P({ na: [40, 4], lean: 6, head: 8 }),
  cheer: P({ na: [162, 14], fa: [150, 18], up: 0 }),
  hips: P({ na: [-34, 112], fa: [-30, 110] }),
  arms: P({ na: [40, 70], fa: [34, 76] }),
  crossed: P({ na: [18, 120], fa: [12, 128] }),
  crouch: P({ lean: 24, head: -10, nl: [62, 112], fl: [50, 100], na: [30, 40], fa: [20, 50] }),
  squat: P({ lean: 34, head: -18, nl: [78, 128], fl: [70, 120], na: [34, 4], fa: [30, 4] }),
  sit: P({ nl: [88, 88], fl: [92, 92], na: [30, 70], fa: [24, 74], lean: 2 }),
  sitLean: P({ nl: [88, 88], fl: [92, 92], na: [60, 40], fa: [50, 44], lean: 10 }),
  sitFloor: P({ nl: [92, 6], fl: [88, 4], na: [30, 20], fa: [20, 25], lean: 6 }),
  lying: P({ rot: -90, hy: 18, nl: [0, 0], fl: [0, 0], na: [6, 8], fa: [-4, 8] }),
  sleeping: P({ rot: -90, hy: 18, nl: [4, 8], fl: [10, 20], na: [14, 40], fa: [-6, 20], head: 6 }),
  sitUp: P({ rot: 0, hy: 22, nl: [92, 2], fl: [92, 2], lean: 8, na: [20, 20], fa: [30, 20], head: 4 }),
  holdBar: P({ lean: 8, na: [24, 4], fa: [24, 4], nl: [4, 0], fl: [0, 0] }),
  deadlift: P({ lean: 52, head: -34, nl: [46, 80], fl: [40, 76], na: [12, 4], fa: [10, 4] }),
  strain: P({ lean: 18, head: 6, na: [60, 40], fa: [56, 44], nl: [8, 4], fl: [-4, 8] }),
  flex: P({ na: [95, 135], fa: [85, 130] }),
  clutch: P({ lean: 14, head: 10, na: [120, 130], fa: [110, 130] }),
  clutchArm: P({ lean: 10, head: 6, na: [30, 100], fa: [20, 10] }),
  facepalm: P({ lean: 4, head: 6, na: [112, 148], fa: [6, 10] }),
  shrug: P({ na: [-6, 60], fa: [-10, 60], head: -4 }),
  wave: P({ na: [152, 28], fa: [-4, 8] }),
  thumbs: P({ na: [92, 100], fa: [-4, 8] }),
  jump: P({ up: 70, lean: -4, nl: [24, 70], fl: [-14, 40], na: [140, 16], fa: [124, 20] }),
  airTuck: P({ up: 70, lean: 10, nl: [70, 100], fl: [62, 96], na: [50, 30], fa: [46, 30] }),
  land: P({ lean: 30, head: -14, nl: [58, 110], fl: [46, 98], na: [60, 10], fa: [44, 10] }),
  fall: P({ up: 0, hy: 100, nl: [26, 40], fl: [-20, 60], na: [150, 20], fa: [138, 24], lean: -8 }),
  freefall: P({ rot: 0, hy: 100, nl: [40, 30], fl: [-30, 40], na: [140, 30], fa: [-140, 30], lean: -14 }),
  star: P({ hy: 100, nl: [34, 6], fl: [-34, 6], na: [120, 8], fa: [-120, 8] }),
  punch: P({ lean: 14, na: [90, 4], fa: [-30, 120], nl: [30, 20], fl: [-26, 10] }),
  chop: P({ lean: 10, na: [168, 8], fa: [-20, 100] }),
  kick: P({ lean: -10, nl: [92, 6], fl: [-6, 0], na: [-30, 70], fa: [60, 70] }),
  hop: P({ up: 22, lean: 10, head: 8, nl: [10, 4], fl: [76, 120], na: [30, 40], fa: [40, 30] }),
  stumble: P({ lean: 28, head: 10, nl: [-30, 20], fl: [40, 30], na: [-40, 20], fa: [100, 30] }),
  dizzy: P({ lean: -6, head: 14, na: [30, 40], fa: [20, 40], nl: [14, 2], fl: [-10, 2] }),
  slump: P({ lean: 16, head: 18, na: [-4, 12], fa: [-8, 14] }),
  scoot: P({ lean: 40, head: -6, nl: [20, 10], fl: [80, 120], na: [60, 30], fa: [50, 30] }),
  headcup: P({ lean: 6, head: 6, na: [140, 150], fa: [-4, 10] }),
  cry: P({ lean: 18, head: 14, na: [118, 146], fa: [100, 150] }),
  think: P({ na: [100, 144], fa: [-4, 10], head: -4 }),
  lookUp: P({ head: -18, na: [6, 8] }),
  skate: P({ lean: 6, nl: [14, 16], fl: [-24, 8], na: [60, 20], fa: [-40, 20] }),
  ride: P({ lean: 26, head: -16, nl: [64, 80], fl: [50, 100], na: [78, 12], fa: [74, 12] }),
  pushed: P({ lean: -18, nl: [-14, 20], fl: [20, 30], na: [100, 20], fa: [90, 30] }),
  tackle: P({ lean: 40, head: -14, nl: [40, 20], fl: [-40, 20], na: [80, 4], fa: [74, 4] }),
  float: P({ hy: 100, rot: -80, nl: [14, 20], fl: [-10, 24], na: [60, 30], fa: [-40, 20] }),
  swim: P({ hy: 100, rot: -86, nl: [20, 30], fl: [-16, 30], na: [150, 20], fa: [-30, 20] }),
  bow: P({ lean: 24, head: 10 }),
  carry: P({ lean: 6, na: [60, 90], fa: [56, 92] }),
  talk: P({ na: [70, 80], fa: [-10, 20], head: 2 }),
  talk2: P({ na: [50, 100], fa: [60, 90], head: -2 }),
  phone: P({ na: [100, 100], fa: [-4, 10], lean: 2 }),
  film: P({ na: [92, 76], fa: [88, 80], lean: 0 }),
  stretch: P({ na: [168, 10], fa: [160, 10], lean: -6, head: -10 }),
};

const rad = (d: number) => (d * Math.PI) / 180;
const D = (a: number, l: number): V2 => [Math.sin(a) * l, Math.cos(a) * l];

export function walkPose(ph: number, run = false): Pose {
  const s = Math.sin(ph), c = Math.cos(ph);
  if (!run) {
    return P({
      lean: 4,
      nl: [30 * s, 4 + 40 * Math.max(0, c)],
      fl: [-30 * s, 4 + 40 * Math.max(0, -c)],
      na: [-26 * s, 14 + 8 * Math.max(0, c)],
      fa: [26 * s, 14 + 8 * Math.max(0, -c)],
    });
  }
  return P({
    lean: 16,
    up: 8 + 10 * Math.abs(c),
    nl: [54 * s, 14 + 96 * Math.max(0, c)],
    fl: [-54 * s, 14 + 96 * Math.max(0, -c)],
    na: [-62 * s + 10, 92],
    fa: [62 * s + 10, 92],
  });
}

export function blendPose(a: Pose, b: Pose, t: number): Pose {
  const l = (x: number, y: number) => lerp(x, y, t);
  const l2 = (x: V2, y: V2): V2 => [l(x[0], y[0]), l(x[1], y[1])];
  return {
    up: l(a.up, b.up), rot: l(a.rot, b.rot), lean: l(a.lean, b.lean), head: l(a.head, b.head),
    hy: a.hy !== undefined && b.hy !== undefined ? l(a.hy, b.hy) : t < 0.5 ? a.hy : b.hy,
    na: l2(a.na, b.na), fa: l2(a.fa, b.fa), nl: l2(a.nl, b.nl), fl: l2(a.fl, b.fl),
  };
}
export type PoseKey = string | Pose;
export type Keys<T> = T | Array<[number, T]>;
export function resolvePose(k: PoseKey, t: number): Pose {
  if (typeof k !== 'string') return k;
  if (k === 'walk') return walkPose(t * 6.2);
  if (k === 'run') return walkPose(t * 11, true);
  if (k === 'walkSlow') return walkPose(t * 4.2);
  if (k === 'runFast') return walkPose(t * 13, true);
  return POSES[k] || POSES.stand;
}
export function poseAt(keys: Keys<PoseKey>, t: number, blend = 0.35): Pose {
  if (!Array.isArray(keys)) return resolvePose(keys, t);
  let idx = 0;
  for (let i = 0; i < keys.length; i++) if (t >= keys[i][0]) idx = i;
  const cur = resolvePose(keys[idx][1], t);
  if (idx === 0) return cur;
  const since = t - keys[idx][0];
  if (since >= blend) return cur;
  const prev = resolvePose(keys[idx - 1][1], t);
  return blendPose(prev, cur, ease.inOut(clamp(since / blend)));
}
export function at<T>(keys: Keys<T>, t: number): T {
  if (!Array.isArray(keys) || (keys.length && !Array.isArray(keys[0]))) return keys as T;
  let v = (keys as Array<[number, T]>)[0][1];
  for (const [kt, kv] of keys as Array<[number, T]>) if (t >= kt) v = kv;
  return v;
}
export function breathe(p: Pose, t: number, seed = 0): Pose {
  const s = Math.sin(t * 2.1 + seed * 3.3), s2 = Math.sin(t * 1.3 + seed);
  return { ...p, lean: p.lean + s * 0.9, head: p.head + s2 * 1.4, na: [p.na[0] + s * 1.6, p.na[1]], fa: [p.fa[0] - s * 1.2, p.fa[1]] };
}

// ---------- skeleton solve ----------
export interface Joints {
  hip: V2; sh: V2; neck: V2; head: V2; tilt: number; lean: number;
  nEl: V2; nH: V2; fEl: V2; fH: V2; nKn: V2; nFt: V2; fKn: V2; fFt: V2; nSa: number; fSa: number;
}
export function solve(p: Pose): Joints {
  const T = 46, Sh = 46, UA = 40, FA = 38;
  const leg = (l: V2) => {
    const h = rad(l[0]), sa = h - rad(l[1]);
    const k = D(h, T);
    const f: V2 = [k[0] + Math.sin(sa) * Sh, k[1] + Math.cos(sa) * Sh];
    return { k, f, sa };
  };
  const nl = leg(p.nl), fl = leg(p.fl);
  const hipH = p.hy ?? Math.max(nl.f[1], fl.f[1]);
  const hip: V2 = [0, -hipH - p.up];
  const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
  const l = rad(p.lean);
  const dirT: V2 = [Math.sin(l), -Math.cos(l)];
  const sh = add(hip, [dirT[0] * 62, dirT[1] * 62]);
  const neck = add(hip, [dirT[0] * 70, dirT[1] * 70]);
  const hd = rad(p.head);
  const head = add(neck, [Math.sin(l + hd) * 29, -Math.cos(l + hd) * 29]);
  const arm = (a: V2) => {
    const a1 = rad(a[0]), a2 = a1 + rad(a[1]);
    const el = add(sh, D(a1, UA));
    return { el, h: add(el, D(a2, FA)) };
  };
  const na = arm(p.na), fa = arm(p.fa);
  const J: Joints = {
    hip, sh, neck, head, tilt: l + hd, lean: l,
    nEl: na.el, nH: na.h, fEl: fa.el, fH: fa.h,
    nKn: add(hip, nl.k), nFt: add(hip, nl.f), fKn: add(hip, fl.k), fFt: add(hip, fl.f), nSa: nl.sa, fSa: fl.sa,
  };
  if (p.rot) {
    const r = rad(p.rot), c = Math.cos(r), s = Math.sin(r);
    const rt = (v: V2): V2 => {
      const dx = v[0] - hip[0], dy = v[1] - hip[1];
      return [hip[0] + dx * c - dy * s, hip[1] + dx * s + dy * c];
    };
    (['sh', 'neck', 'head', 'nEl', 'nH', 'fEl', 'fH', 'nKn', 'nFt', 'fKn', 'fFt'] as const).forEach((k) => ((J as any)[k] = rt((J as any)[k])));
    J.tilt += r; J.lean += r; J.nSa += r; J.fSa += r;
  }
  return J;
}

// ---------- outfits ----------
export interface Outfit {
  top?: 'jacket' | 'hoodie' | 'tee' | 'coat' | 'track' | 'none';
  color?: string;
  hat?: 'cap' | 'beanie' | 'hard' | 'band' | 'none';
  hatColor?: string;
  glasses?: boolean;
  hair?: 'bun' | 'pony' | 'long' | 'spiky' | 'none';
  kid?: boolean;
  size?: number;
  bag?: string;
}
export const CAST: Record<string, Outfit> = {
  you: { top: 'jacket', color: S.hero, hat: 'cap', hatColor: S.heroCap },
  mina: { top: 'none', hat: 'beanie', hatColor: '#f29ac0', hair: 'pony', size: 0.94 },
  okafor: { top: 'coat', color: '#eef0f6', glasses: true, hair: 'bun' },
  coach: { top: 'none', hat: 'band', hatColor: '#ff8a2a', size: 1.04 },
  brick: { top: 'hoodie', color: '#d64a33', size: 1.14 },
  mom: { top: 'track', color: '#8a5ad6', hair: 'bun' },
  extra: {},
  extraTall: { size: 1.1 },
  extraKid: { kid: true },
  worker: { top: 'none', hat: 'hard', hatColor: '#f2c21a' },
};

type Mode = 'normal' | 'rim' | 'ghost';
interface FigOpts {
  x: number; y: number; s?: number; f?: 1 | -1; pose: Pose; outfit: Outfit; expr?: string; blink?: boolean;
  rim?: { color: string; dir: [number, number]; w?: number }; shadow?: boolean; alpha?: number; ghost?: string; skel?: boolean;
}

function drawHat(g: G, o: Outfit, col: (c: string) => string) {
  const hc = o.hatColor || '#888';
  if (o.hat === 'cap') {
    g.beginPath(); g.arc(0, 0, 28.5, Math.PI + 0.5, Math.PI * 2 - 0.5); g.closePath();
    g.fillStyle = col(hc); g.fill();
    line(g, 10, -13, 47, -9, 7, col(shade(hc, -0.25)));
    circle(g, 0, -28, 3.2, col(shade(hc, -0.3)));
  } else if (o.hat === 'beanie') {
    g.beginPath(); g.arc(0, -1, 29.5, Math.PI + 0.3, Math.PI * 2 - 0.3); g.closePath();
    g.fillStyle = col(hc); g.fill();
    g.save(); g.rotate(-0.05);
    g.fillStyle = col(shade(hc, -0.18)); g.fillRect(-27, -17, 54, 8);
    g.restore();
    circle(g, 0, -33, 8, col(shade(hc, 0.3)));
  } else if (o.hat === 'hard') {
    g.beginPath(); g.arc(0, 0, 29, Math.PI + 0.45, Math.PI * 2 - 0.45); g.closePath();
    g.fillStyle = col(hc); g.fill();
    line(g, -30, -13, 38, -13, 5, col(shade(hc, -0.2)));
    line(g, 0, -29, 0, -14, 4, col(shade(hc, -0.2)));
  } else if (o.hat === 'band') {
    line(g, -25, -12, 26, -14, 7, col(hc), 'butt');
    line(g, -26, -11, -44, -2, 5, col(hc));
    line(g, -26, -11, -42, -12, 5, col(hc));
  }
}

const EYES: Record<string, { e: string; br?: number; b?: number; m: string; extra?: string }> = {
  neutral: { e: 'dot', m: 'line' },
  smile: { e: 'dot', m: 'smile' },
  happy: { e: 'arc', m: 'openSmile', br: 0 },
  joy: { e: 'arc', m: 'openBig', br: 0 },
  surprised: { e: 'ring', br: -3, m: 'o' },
  shocked: { e: 'ringBig', br: -4, b: 3, m: 'openBig' },
  scared: { e: 'ringBig', br: -3, b: 6, m: 'wavy' },
  worried: { e: 'dot', b: 6, m: 'frown' },
  nervous: { e: 'dot', b: 5, m: 'wavy', extra: 'sweat' },
  angry: { e: 'dot', b: -7, m: 'frown' },
  determined: { e: 'dot', b: -4, br: 2, m: 'tight' },
  sad: { e: 'dot', b: 7, m: 'frown' },
  cry: { e: 'closed', b: 6, m: 'openFrown', extra: 'tears' },
  smirk: { e: 'dot', b: -2, m: 'smirk' },
  sleepy: { e: 'line', m: 'small' },
  thinking: { e: 'dotUp', b: 2, m: 'small' },
  confused: { e: 'dot', b: 3, m: 'wavy' },
  awe: { e: 'ring', br: -3, m: 'openSmile' },
  pain: { e: 'squint', b: 5, m: 'openBig' },
  dizzy: { e: 'x', m: 'wavy' },
  blank: { e: 'dot', m: 'small' },
};

function drawFace(g: G, expr: string, blink: boolean) {
  const E = EYES[expr] || EYES.neutral;
  const c = S.cream;
  const eyes = [8, 20];
  const ey = -1;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const kind = blink && (E.e === 'dot' || E.e === 'ring' || E.e === 'dotUp') ? 'line' : E.e;
  eyes.forEach((x) => {
    g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 2.8;
    if (kind === 'dot') circle(g, x, ey, 3.5, c);
    else if (kind === 'dotUp') circle(g, x + 1, ey - 2.5, 3.5, c);
    else if (kind === 'ring') { circle(g, x, ey, 5.2, undefined, c, 2.4); circle(g, x, ey, 1.8, c); }
    else if (kind === 'ringBig') { circle(g, x, ey, 6.6, undefined, c, 2.6); circle(g, x, ey, 2, c); }
    else if (kind === 'arc') { g.beginPath(); g.arc(x, ey + 3, 4.8, Math.PI + 0.25, Math.PI * 2 - 0.25); g.stroke(); }
    else if (kind === 'closed') { g.beginPath(); g.arc(x, ey - 2, 4.5, 0.3, Math.PI - 0.3); g.stroke(); }
    else if (kind === 'line') { g.beginPath(); g.moveTo(x - 4.5, ey + 1); g.lineTo(x + 4.5, ey + 1); g.stroke(); }
    else if (kind === 'squint') { g.beginPath(); g.moveTo(x - 4, ey - 4.5); g.lineTo(x + 3.5, ey); g.lineTo(x - 4, ey + 4.5); g.stroke(); }
    else if (kind === 'x') { g.beginPath(); g.moveTo(x - 4, ey - 4); g.lineTo(x + 4, ey + 4); g.moveTo(x + 4, ey - 4); g.lineTo(x - 4, ey + 4); g.stroke(); }
  });
  if (E.b !== undefined || E.br !== undefined) {
    const b = E.b ?? 0, br = E.br ?? 0, by = -10 + br;
    g.lineWidth = 2.8; g.strokeStyle = c;
    g.beginPath(); g.moveTo(eyes[0] - 5, by); g.lineTo(eyes[0] + 5, by - b); g.stroke();
    g.beginPath(); g.moveTo(eyes[1] - 5, by - b); g.lineTo(eyes[1] + 5, by); g.stroke();
  }
  g.lineWidth = 2.8; g.strokeStyle = c; g.fillStyle = c;
  const mx = 14, my = 13;
  switch (E.m) {
    case 'line': g.beginPath(); g.moveTo(mx - 5, my + 1); g.lineTo(mx + 5, my + 1); g.stroke(); break;
    case 'small': g.beginPath(); g.moveTo(mx - 3, my + 2); g.lineTo(mx + 4, my + 2); g.stroke(); break;
    case 'tight': g.beginPath(); g.moveTo(mx - 6, my + 1); g.lineTo(mx + 6, my + 1); g.stroke(); break;
    case 'smile': g.beginPath(); g.arc(mx, my - 5, 9, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); break;
    case 'frown': g.beginPath(); g.arc(mx, my + 8, 7, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); break;
    case 'openFrown': g.beginPath(); g.ellipse(mx, my + 3, 6, 5, 0, Math.PI, 0); g.fill(); break;
    case 'o': circle(g, mx, my + 1, 3.6, undefined, c, 2.6); break;
    case 'openSmile': g.beginPath(); g.arc(mx, my - 3, 9, 0, Math.PI); g.closePath(); g.fill(); break;
    case 'openBig': g.beginPath(); g.ellipse(mx, my + 2, 7.5, 7, 0, 0, Math.PI * 2); g.fill(); break;
    case 'smirk': g.beginPath(); g.moveTo(mx - 6, my + 3); g.quadraticCurveTo(mx + 2, my + 5, mx + 9, my - 2); g.stroke(); break;
    case 'wavy': g.beginPath(); g.moveTo(mx - 8, my + 2); g.bezierCurveTo(mx - 4, my - 3, mx - 1, my + 6, mx + 2, my + 1); g.bezierCurveTo(mx + 4, my - 3, mx + 7, my + 4, mx + 9, my); g.stroke(); break;
  }
  if (E.extra === 'sweat') {
    g.fillStyle = 'rgba(190,230,255,0.9)';
    g.beginPath(); g.moveTo(31, -22); g.quadraticCurveTo(38, -10, 31, -8); g.quadraticCurveTo(24, -10, 31, -22); g.fill();
  }
  if (E.extra === 'tears') {
    g.strokeStyle = 'rgba(190,230,255,0.9)'; g.lineWidth = 3;
    [8, 20].forEach((x) => { g.beginPath(); g.moveTo(x, 5); g.lineTo(x - 2, 22); g.stroke(); });
  }
}

function drawHead(g: G, o: Outfit, expr: string, blink: boolean, mode: Mode, rimColor: string, ghost?: string) {
  const col = (c: string) => (mode === 'rim' ? rimColor : mode === 'ghost' ? ghost! : c);
  // hair behind
  const ink = col(S.ink);
  if (o.hair === 'pony') { g.strokeStyle = ink; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-24, -10); g.quadraticCurveTo(-52, -4, -50, 26); g.stroke(); }
  if (o.hair === 'long') { g.fillStyle = ink; g.beginPath(); g.moveTo(-20, -20); g.quadraticCurveTo(-46, 10, -34, 50); g.lineTo(-10, 30); g.closePath(); g.fill(); }
  if (o.hair === 'spiky') { poly(g, [[-18, -22], [-12, -44], [-2, -26], [8, -46], [14, -24], [26, -34], [24, -14]], ink); }
  circle(g, 0, 0, 26, ink);
  if (o.hair === 'bun') circle(g, -14, -31, 11, ink);
  if (mode === 'normal') {
    drawFace(g, expr, blink);
    if (o.glasses) {
      g.strokeStyle = S.cream; g.lineWidth = 2.2;
      [8, 20].forEach((x) => { g.beginPath(); g.arc(x, -1, 7.8, 0, Math.PI * 2); g.stroke(); });
      line(g, 15.5, -1, 12.5, -1, 2, S.cream);
    }
  }
  if (o.hat && o.hat !== 'none') drawHat(g, o, col);
}

function sleeveCol(o: Outfit) { return o.color || S.hero; }

function drawBody(g: G, J: Joints, o: FigOpts, mode: Mode) {
  const ft = o.outfit;
  const rimC = o.rim?.color || '#fff';
  const ghost = o.ghost || 'rgba(120,200,255,0.25)';
  const col = (c: string) => (mode === 'rim' ? rimC : mode === 'ghost' ? ghost : c);
  const ink = col(S.ink), far = col(S.inkFar);
  const top = ft.top && ft.top !== 'none' ? ft.top : null;
  const tc = sleeveCol(ft);
  const longSleeve = top === 'jacket' || top === 'hoodie' || top === 'track' || top === 'coat';
  const armCol = (isFar: boolean) => (top && (longSleeve || top === 'tee') ? col(isFar ? shade(tc, -0.5) : tc) : isFar ? far : ink);

  const leg = (kn: V2, ft_: V2, sa: number, c: string) => {
    line(g, J.hip[0], J.hip[1], kn[0], kn[1], 13, c);
    line(g, kn[0], kn[1], ft_[0], ft_[1], 12, c);
    line(g, ft_[0], ft_[1], ft_[0] + Math.cos(sa) * 15, ft_[1] - Math.sin(sa) * 15, 10, c);
  };
  const arm = (el: V2, h: V2, isFar: boolean) => {
    const c = armCol(isFar);
    const w = top ? 15 : 11.5;
    line(g, J.sh[0], J.sh[1], el[0], el[1], w, c);
    if (top === 'tee') line(g, el[0], el[1], h[0], h[1], 11, isFar ? far : ink);
    else line(g, el[0], el[1], h[0], h[1], top ? 13.5 : 11.5, c);
    circle(g, h[0], h[1], top ? 7.5 : 6.2, isFar ? far : ink);
    if (top === 'track' && mode === 'normal') { line(g, J.sh[0], J.sh[1], el[0], el[1], 3, rgba('#ffffff', 0.7)); }
  };
  // far limbs
  leg(J.fKn, J.fFt, J.fSa, far);
  arm(J.fEl, J.fH, true);
  // torso
  const t = J.hip, n = J.sh;
  const nx = Math.cos(J.lean), ny = Math.sin(J.lean); // forward normal
  if (top === 'coat') {
    const hem = 62;
    const dn: V2 = [-Math.sin(J.lean) * 0 + 0, 0];
    void dn;
    poly(g, [
      [n[0] - nx * 10, n[1] - ny * 10], [n[0] + nx * 11, n[1] + ny * 11],
      [t[0] + 14 + nx * 4, t[1] + hem * 0.62], [t[0] - 12, t[1] + hem * 0.7],
    ], col(tc));
    if (mode === 'normal') {
      line(g, n[0] + nx * 5, n[1] + ny * 5, t[0] + 6, t[1] + hem * 0.62, 2, 'rgba(0,0,0,0.25)');
      line(g, n[0] + nx * 3, n[1] + ny * 3 + 8, n[0] + nx * 3 + 8, n[1] + ny * 3 + 8 + 12, 2, 'rgba(0,0,0,0.25)');
    }
  } else if (top) {
    const w = top === 'tee' ? 21 : 26;
    line(g, t[0] - ny * 0 , t[1] + 3, n[0], n[1] + 1, w, col(tc));
    if (top === 'hoodie') circle(g, J.neck[0] - nx * 9, J.neck[1] - ny * 9 + 4, 13, col(shade(tc, -0.2)));
    if (mode === 'normal') {
      if (top === 'jacket' || top === 'track') {
        line(g, t[0] + nx * 7, t[1] - ny * 7 - 4, n[0] + nx * 7, n[1] + ny * 7, 2.2, rgba(shade(tc, 0.5), 0.85));
        line(g, t[0] - nx * 9, t[1] + 4 - ny * 4, t[0] + nx * 11, t[1] + 4 + ny * 4, 3, rgba(shade(tc, -0.4), 0.8));
      }
    }
    if (top === 'jacket' && mode === 'normal') {
      line(g, n[0] + nx * 1 - 8, n[1] - 3, n[0] + nx * 8, n[1] + 6, 5, shade(tc, 0.18));
    }
  } else {
    line(g, t[0], t[1], J.neck[0], J.neck[1], 15, ink);
  }
  // neck
  line(g, J.neck[0], J.neck[1], J.head[0], J.head[1], 10, ink);
  // near leg
  leg(J.nKn, J.nFt, J.nSa, ink);
  // head
  g.save();
  g.translate(J.head[0], J.head[1]);
  g.rotate(J.tilt);
  drawHead(g, ft, o.expr || 'neutral', !!o.blink, mode, rimC, ghost);
  g.restore();
  // near arm
  arm(J.nEl, J.nH, false);
}

export function drawFigure(g: G, o: FigOpts, cb?: (J: Joints) => void) {
  const size = (o.outfit.size ?? 1) * (o.outfit.kid ? 0.74 : 1) * (o.s ?? 1);
  const f = o.f ?? 1;
  const J = solve(o.pose);
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  if (o.shadow !== false) {
    const ht = clamp(1 - (o.pose.up + (o.pose.hy ? 0 : 0)) / 400, 0.4, 1);
    g.save();
    g.translate(o.x, o.y);
    g.scale(size, size);
    const grd = g.createRadialGradient(0, 4, 2, 0, 4, 70);
    grd.addColorStop(0, `rgba(0,0,0,${0.45 * ht})`);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.beginPath(); g.ellipse(0, 4, 74 * ht + 10, 12 * ht + 3, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  if (o.rim && !o.ghost) {
    const w = (o.rim.w ?? 4.2);
    g.save();
    g.translate(o.x + o.rim.dir[0] * w, o.y + o.rim.dir[1] * w);
    g.scale(size * f, size);
    drawBody(g, J, o, 'rim');
    g.restore();
  }
  g.save();
  g.translate(o.x, o.y);
  g.scale(size * f, size);
  drawBody(g, J, o, o.ghost ? 'ghost' : 'normal');
  if (cb) cb(J);
  g.restore();
  g.restore();
}

// ---------- giant face close-up ----------
export function bigFace(g: G, o: { x: number; y: number; r: number; outfit: Outfit; expr?: string; blink?: boolean; f?: 1 | -1; rim?: { color: string; dir: [number, number] }; tilt?: number }) {
  const k = o.r / 26;
  const ft = o.outfit;
  const rimC = o.rim?.color || '#fff';
  const draw = (mode: Mode) => {
    const col = (c: string) => (mode === 'rim' ? rimC : c);
    const tc = sleeveCol(ft);
    if (ft.top && ft.top !== 'none') {
      g.beginPath(); g.ellipse(-6, 122, 96, 86, 0, Math.PI, Math.PI * 2); g.closePath();
      g.fillStyle = col(tc); g.fill();
      if (mode === 'normal') {
        line(g, 10, 40, 12, 110, 2.4, rgba(shade(tc, 0.5), 0.8));
        poly(g, [[-14, 34], [12, 40], [4, 60]], shade(tc, 0.12));
        poly(g, [[-30, 38], [-14, 34], [4, 60], [-18, 56]], shade(tc, -0.2));
      }
    } else {
      g.beginPath(); g.ellipse(-6, 122, 90, 86, 0, Math.PI, Math.PI * 2); g.closePath();
      g.fillStyle = col(S.ink); g.fill();
    }
    line(g, -2, 24, 0, 42, 20, col(S.ink));
    g.save();
    g.rotate(o.tilt || 0);
    drawHead(g, ft, o.expr || 'neutral', !!o.blink, mode, rimC);
    g.restore();
  };
  g.save();
  g.translate(o.x, o.y);
  g.scale(k * (o.f ?? 1), k);
  if (o.rim) {
    g.save();
    const w = 1.9;
    g.translate(o.rim.dir[0] * w * (o.f ?? 1), o.rim.dir[1] * w);
    draw('rim');
    g.restore();
  }
  draw('normal');
  g.restore();
}

// ---------- X-ray / blueprint skeleton ----------
export function drawSkeleton(g: G, J: Joints, o: { color?: string; glow?: string; thick?: number; alpha?: number; pulse?: number; highlight?: string[]; hl?: string } = {}) {
  const c = o.color || '#e9f6ff';
  const k = o.thick ?? 1;
  const hl = o.hl || '#ffd54a';
  const hs = o.highlight || [];
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = 18 + (o.pulse || 0) * 18; }
  const bone = (a: V2, b: V2, w: number, name?: string) => {
    const cc = name && hs.includes(name) ? hl : c;
    line(g, a[0], a[1], b[0], b[1], w * k, cc);
    circle(g, a[0], a[1], w * 0.78 * k, cc);
    circle(g, b[0], b[1], w * 0.78 * k, cc);
  };
  const dirT: V2 = [Math.sin(J.lean), -Math.cos(J.lean)];
  const nrm: V2 = [Math.cos(J.lean), Math.sin(J.lean)];
  // far limbs dimmer
  g.globalAlpha *= 0.7;
  bone(J.hip, J.fKn, 7, 'femur'); bone(J.fKn, J.fFt, 5.5, 'tibia');
  bone(J.sh, J.fEl, 5, 'humerus'); bone(J.fEl, J.fH, 4, 'radius');
  g.globalAlpha /= 0.7;
  // spine
  for (let i = 0; i < 9; i++) {
    const tt = i / 8;
    const px = lerp(J.hip[0], J.neck[0], tt) - nrm[0] * 3, py = lerp(J.hip[1], J.neck[1], tt) - nrm[1] * 3;
    circle(g, px, py, 4.6 * k, hs.includes('spine') ? hl : c);
  }
  // ribs
  for (let i = 0; i < 6; i++) {
    const b: V2 = [J.hip[0] + dirT[0] * (34 + i * 6.2), J.hip[1] + dirT[1] * (34 + i * 6.2)];
    const len = 26 - Math.abs(i - 1.5) * 3.4;
    const e: V2 = [b[0] + nrm[0] * len - dirT[0] * 8, b[1] + nrm[1] * len - dirT[1] * 8];
    const cp: V2 = [b[0] + nrm[0] * (len + 4) + dirT[0] * 4, b[1] + nrm[1] * (len + 4) + dirT[1] * 4];
    g.strokeStyle = hs.includes('ribs') ? hl : c; g.lineWidth = 3.4 * k;
    g.beginPath(); g.moveTo(b[0], b[1]); g.quadraticCurveTo(cp[0], cp[1], e[0], e[1]); g.stroke();
  }
  line(g, J.sh[0] + nrm[0] * 18, J.sh[1] + nrm[1] * 18, J.hip[0] + dirT[0] * 36 + nrm[0] * 18, J.hip[1] + dirT[1] * 36 + nrm[1] * 18, 3 * k, c);
  // clavicle
  line(g, J.neck[0] - nrm[0] * 6, J.neck[1] - nrm[1] * 6, J.sh[0] + nrm[0] * 6, J.sh[1] + nrm[1] * 6, 3.6 * k, c);
  // pelvis
  g.fillStyle = hs.includes('pelvis') ? hl : c;
  g.beginPath(); g.ellipse(J.hip[0], J.hip[1], 15 * k, 10 * k, J.lean, 0, Math.PI * 2); g.fill();
  // near limbs
  bone(J.hip, J.nKn, 8, 'femur'); bone(J.nKn, J.nFt, 6, 'tibia');
  bone(J.nFt, [J.nFt[0] + Math.cos(J.nSa) * 14, J.nFt[1] - Math.sin(J.nSa) * 14], 4);
  bone(J.sh, J.nEl, 5.6, 'humerus'); bone(J.nEl, J.nH, 4.4, 'radius');
  // skull
  const sk = hs.includes('skull') ? hl : c;
  g.save();
  g.translate(J.head[0], J.head[1]); g.rotate(J.tilt);
  g.fillStyle = sk;
  g.beginPath(); g.ellipse(-1, -3, 24 * k, 22 * k, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(9, 20, 12 * k, 8 * k, 0, 0, Math.PI * 2); g.fill();
  g.shadowBlur = 0;
  g.fillStyle = '#0a1830';
  g.beginPath(); g.ellipse(8, -2, 5, 6.5, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(-4, -2, 4, 6, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(15, 8); g.lineTo(18, 12); g.lineTo(12, 12); g.fill();
  g.restore();
  g.restore();
}

export function xrayPanel(g: G, x: number, y: number, w: number, h: number, a = 1) {
  g.save();
  g.globalAlpha *= a;
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, '#05243f'); gr.addColorStop(1, '#021326');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  glow(g, x + w / 2, y + h / 2, Math.max(w, h) * 0.7, '#3a9bd8', 0.22);
  g.strokeStyle = 'rgba(143,208,255,0.35)'; g.lineWidth = 2;
  g.strokeRect(x, y, w, h);
  g.restore();
}
export const blinkAt = (t: number, seed = 0, period = 3.2) => ((t + hash(seed) * period) % period) > period - 0.14;
