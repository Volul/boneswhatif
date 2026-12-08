// Core helpers for the 2D studio engine (port of the aiTrends "2D look": ink figures, rim light, graded moody sets)
export const W = 1920;
export const H = 1080;
export const GY = 760; // ground line
export const CX = W / 2;
export type G = CanvasRenderingContext2D;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = {
  lin: (t: number) => t,
  in: (t: number) => t * t,
  out: (t: number) => 1 - (1 - t) * (1 - t),
  inOut: (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  outBack: (t: number) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};
/** progress of t between a and b, clamped 0..1 */
export const prog = (t: number, a: number, b: number) => clamp((t - a) / Math.max(1e-6, b - a));
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- colour ----------
export function hex(c: string): [number, number, number] {
  if (c[0] !== '#') return [128, 128, 128];
  let h = c.slice(1);
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgba = (c: string, a = 1) => {
  const [r, g, b] = hex(c);
  return `rgba(${r},${g},${b},${a})`;
};
export function mix(a: string, b: string, t: number) {
  const A = hex(a), B = hex(b);
  return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
}
/** amt -1..1 : toward black / toward white */
export function shade(c: string, amt: number) {
  return amt < 0 ? mix(c, '#000000', -amt) : mix(c, '#ffffff', amt);
}

// ---------- style tokens (style: "dusk" – mauve shadows, amber key, cream rim) ----------
export const S = {
  ink: '#07060b',
  inkFar: '#2b2536',
  cream: '#f4efe6',
  gold: '#ffc93c',
  accent: '#ff6a4d',
  blueprint: '#8fd0ff',
  navy: '#0b2547',
  hero: '#2f6bd8',
  heroCap: '#4f8fff',
};

export interface Mood {
  sky: [string, string, string];
  key: string; rim: string; wall: string; floor: string; dark: string; practical: string; fog: string; grass: string; road: string;
}
export const MOODS: Record<string, Mood> = {
  day: { sky: ['#4b7fc4', '#8fbbe3', '#f7dcb2'], key: '#fff0c4', rim: '#fff4d6', wall: '#6a7da8', floor: '#4d5a7c', dark: '#262f4a', practical: '#fff2b0', fog: '#cfe3f5', grass: '#3f6b55', road: '#38405a' },
  golden: { sky: ['#6a4a8a', '#ff9a58', '#ffd89a'], key: '#ffc070', rim: '#ffe2b0', wall: '#6b4561', floor: '#3e2a45', dark: '#1e1430', practical: '#ffd98a', fog: '#ffb07a', grass: '#4a5a45', road: '#3a2f4a' },
  dusk: { sky: ['#241a45', '#8a3f6e', '#f2a65e'], key: '#ffb45e', rim: '#ffd9a2', wall: '#3b2a54', floor: '#2a2040', dark: '#130e22', practical: '#ffd07a', fog: '#a86a9c', grass: '#2f3f45', road: '#2a2338' },
  night: { sky: ['#060a1d', '#141d48', '#2e3d7c'], key: '#9fbaff', rim: '#c3d6ff', wall: '#1c2244', floor: '#12162e', dark: '#080a18', practical: '#ffc86e', fog: '#3a4a8c', grass: '#16243a', road: '#14172a' },
  interiorWarm: { sky: ['#3a2a52', '#7a456a', '#e59a63'], key: '#ffb870', rim: '#ffdcae', wall: '#523650', floor: '#35223a', dark: '#190f24', practical: '#ffd48a', fog: '#b87a8a', grass: '#2f3f45', road: '#2a2338' },
  interiorCool: { sky: ['#0e1430', '#243066', '#4a5ea8'], key: '#8fb4ff', rim: '#c0d6ff', wall: '#222c4a', floor: '#161d34', dark: '#0a0e1e', practical: '#ffcf80', fog: '#3a4a88', grass: '#2f3f45', road: '#2a2338' },
  clinic: { sky: ['#3a5878', '#7aa0c0', '#d6e8f2'], key: '#d8ecff', rim: '#f0f8ff', wall: '#3e5874', floor: '#26384c', dark: '#142030', practical: '#e8f4ff', fog: '#a8c8e0', grass: '#2f3f45', road: '#2a2338' },
  storm: { sky: ['#12162a', '#2a3050', '#4a5878'], key: '#a8c0e8', rim: '#d0e0ff', wall: '#222a44', floor: '#161c30', dark: '#0a0e1c', practical: '#ffc880', fog: '#5a6a90', grass: '#16243a', road: '#14172a' },
  void: { sky: ['#05060f', '#0a0f24', '#101a3a'], key: '#9fc4ff', rim: '#cfe2ff', wall: '#0c1530', floor: '#080e22', dark: '#04060e', practical: '#9fe8ff', fog: '#1a2850', grass: '#16243a', road: '#14172a' },
};
export const mood = (k: string): Mood => MOODS[k] || MOODS.dusk;

// ---------- canvas creation (browser or node-canvas for QC) ----------
export function mk(w: number, h: number): HTMLCanvasElement {
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  return (globalThis as any).__mkCanvas(w, h);
}

// ---------- drawing helpers ----------
export function vgrad(g: G, x: number, y: number, w: number, h: number, stops: [number, string][]) {
  const gr = g.createLinearGradient(0, y, 0, y + h);
  stops.forEach(([o, c]) => gr.addColorStop(o, c));
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
}
export function sky(g: G, M: Mood, y0 = -3000, y1 = GY + 40, x0 = -2500, x1 = W + 2500) {
  const gr = g.createLinearGradient(0, y0 > -1000 ? y0 : -400, 0, y1);
  gr.addColorStop(0, M.sky[0]);
  gr.addColorStop(0.55, M.sky[1]);
  gr.addColorStop(1, M.sky[2]);
  g.fillStyle = gr;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
}
export function glow(g: G, x: number, y: number, r: number, color: string, a = 0.6) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgba(color, a));
  gr.addColorStop(0.35, rgba(color, a * 0.4));
  gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
export function rrect(g: G, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
  g.closePath();
}
export function line(g: G, x1: number, y1: number, x2: number, y2: number, w: number, c: string, cap: CanvasLineCap = 'round') {
  g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap;
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
export function circle(g: G, x: number, y: number, r: number, fill?: string, stroke?: string, lw = 2) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
export function poly(g: G, pts: number[][], fill?: string, stroke?: string, lw = 2) {
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}

export const FONT = {
  title: "'Fredoka','Baloo 2','Trebuchet MS',system-ui,sans-serif",
  label: "'Nunito','Segoe UI',system-ui,sans-serif",
  serif: "'Playfair Display','Georgia',serif",
};
/** text with manual letter spacing; align: 'l' | 'c' | 'r' */
export function text(g: G, s: string, x: number, y: number, size: number, color: string, o: { font?: string; weight?: number | string; italic?: boolean; align?: 'l' | 'c' | 'r'; sp?: number; stroke?: string; strokeW?: number; shadow?: string; blur?: number; alpha?: number } = {}) {
  const sp = o.sp ?? 0;
  g.save();
  g.font = `${o.italic ? 'italic ' : ''}${o.weight ?? 700} ${size}px ${o.font ?? FONT.title}`;
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  const widths = [...s].map((ch) => g.measureText(ch).width + sp);
  const total = widths.reduce((a, b) => a + b, 0) - sp;
  let cx = o.align === 'c' ? x - total / 2 : o.align === 'r' ? x - total : x;
  if (o.shadow) { g.shadowColor = o.shadow; g.shadowBlur = o.blur ?? 24; }
  [...s].forEach((ch, i) => {
    if (o.stroke) { g.lineWidth = o.strokeW ?? 6; g.strokeStyle = o.stroke; g.lineJoin = 'round'; g.strokeText(ch, cx, y); }
    g.fillStyle = color;
    g.fillText(ch, cx, y);
    cx += widths[i];
  });
  g.restore();
  return total;
}

// ---------- camera ----------
export interface Cam { x: number; y: number; z: number; r: number }
export function applyCam(g: G, c: Cam) {
  g.translate(W / 2, H / 2);
  g.rotate(c.r);
  g.scale(c.z, c.z);
  g.translate(-W / 2 - c.x, -H / 2 - c.y);
}
/** parallax layer: depth <1 far, 1 = world, >1 foreground */
export function layer(g: G, cam: Cam, depth: number, fn: () => void) {
  g.save();
  g.translate(cam.x * (1 - depth), cam.y * (1 - depth));
  fn();
  g.restore();
}
export function blurLayer(g: G, px: number, cam: Cam, depth: number, fn: () => void) {
  g.save();
  g.translate(cam.x * (1 - depth), cam.y * (1 - depth));
  if (px > 0 && 'filter' in g) (g as any).filter = `blur(${px}px)`;
  fn();
  g.restore();
}

// ---------- final grade: vignette, tint, grain, letterbox ----------
let vigCanvas: HTMLCanvasElement | null = null;
let grainTiles: HTMLCanvasElement[] = [];
function buildGrade() {
  vigCanvas = mk(W / 4, H / 4);
  const v = vigCanvas.getContext('2d')!;
  const gr = v.createRadialGradient(W / 8, H / 8, H / 8 * 0.55, W / 8, H / 8, H / 4 * 1.15);
  gr.addColorStop(0, 'rgba(10,4,24,0)');
  gr.addColorStop(1, 'rgba(10,4,24,0.72)');
  v.fillStyle = gr; v.fillRect(0, 0, W / 4, H / 4);
  const r = rng(77);
  for (let k = 0; k < 4; k++) {
    const c = mk(256, 256);
    const x = c.getContext('2d')!;
    const id = x.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) {
      const n = r() * 255;
      id.data[i * 4] = n; id.data[i * 4 + 1] = n; id.data[i * 4 + 2] = n; id.data[i * 4 + 3] = 255;
    }
    x.putImageData(id, 0, 0);
    grainTiles.push(c);
  }
}
export function grade(g: G, frame: number, tint = 1) {
  if (!vigCanvas) buildGrade();
  g.save();
  g.globalCompositeOperation = 'soft-light';
  g.fillStyle = `rgba(255,160,110,${0.1 * tint})`;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(vigCanvas!, 0, 0, W, H);
  g.globalCompositeOperation = 'overlay';
  g.globalAlpha = 0.07;
  const tile = grainTiles[frame % 4];
  const ox = (hash(frame) * 256) | 0, oy = (hash(frame + 9) * 256) | 0;
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) g.drawImage(tile, x, y);
  g.restore();
}
export function bars(g: G, amount: number) {
  // amount: height of each bar in px
  if (amount <= 0.5) return;
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, amount);
  g.fillRect(0, H - amount, W, amount);
}
export const BAR = { none: 0, wide: 58, scope: 130 } as const;
