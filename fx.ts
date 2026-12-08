import { G, Cam, Mood, W, H, hash, rgba, glow, rng, clamp, ease, circle } from './core';

export interface Env {
  t: number; // local time in shot
  u: number; // 0..1 progress in shot
  T: number; // global time
  d: number; // shot duration
  cam: Cam;
  M: Mood;
  frame: number;
}

export function dust(g: G, t: number, o: { n?: number; x?: number; y?: number; w?: number; h?: number; color?: string; seed?: number; a?: number; size?: number } = {}) {
  const n = o.n ?? 40, x0 = o.x ?? -200, y0 = o.y ?? 0, w = o.w ?? W + 400, h = o.h ?? H;
  g.save();
  for (let i = 0; i < n; i++) {
    const s = (o.seed ?? 1) * 100 + i;
    const px = x0 + ((hash(s) * w + t * (6 + hash(s + 1) * 14)) % w);
    const py = y0 + ((hash(s + 2) * h - t * (4 + hash(s + 3) * 10) + h * 10) % h);
    const r = (o.size ?? 1) * (1 + hash(s + 4) * 2.4);
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + hash(s + 5) * 6));
    g.fillStyle = rgba(o.color || '#ffe6bd', (o.a ?? 0.45) * tw);
    g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
export function rain(g: G, t: number, o: { n?: number; color?: string; len?: number; slant?: number; a?: number } = {}) {
  const n = o.n ?? 160, len = o.len ?? 46, sl = o.slant ?? 0.22;
  g.save();
  g.strokeStyle = rgba(o.color || '#bcd2ff', o.a ?? 0.28);
  g.lineWidth = 1.8;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const sp = 900 + hash(i + 3) * 700;
    const y = ((hash(i) * (H + 200) + t * sp) % (H + 200)) - 100;
    const x = ((hash(i + 9) * (W + 400) - y * sl) % (W + 400)) - 100;
    g.moveTo(x, y); g.lineTo(x - len * sl, y - len * 0.9 * (sp / 1500) - 10);
  }
  g.stroke();
  g.restore();
}
export function stars(g: G, t: number, o: { n?: number; y0?: number; y1?: number; x0?: number; x1?: number; seed?: number } = {}) {
  const n = o.n ?? 120;
  const x0 = o.x0 ?? -200, x1 = o.x1 ?? W + 200, y0 = o.y0 ?? -200, y1 = o.y1 ?? 520;
  g.save();
  for (let i = 0; i < n; i++) {
    const s = (o.seed ?? 4) * 77 + i;
    const x = x0 + hash(s) * (x1 - x0), y = y0 + hash(s + 1) * (y1 - y0);
    const a = 0.3 + 0.7 * Math.abs(Math.sin(t * (0.6 + hash(s + 2)) + hash(s + 3) * 9));
    g.fillStyle = `rgba(255,250,235,${a * 0.8})`;
    g.beginPath(); g.arc(x, y, 0.8 + hash(s + 4) * 1.6, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
export function godRays(g: G, x: number, y: number, o: { ang?: number; spread?: number; len?: number; color?: string; a?: number; n?: number; t?: number } = {}) {
  const n = o.n ?? 7, ang = o.ang ?? Math.PI / 2, sp = o.spread ?? 0.9, len = o.len ?? 1400, t = o.t ?? 0;
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = ang - sp / 2 + (sp * (i + 0.5)) / n + Math.sin(t * 0.3 + i) * 0.015;
    const wdt = 0.05 + hash(i + 11) * 0.06;
    const gr = g.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len);
    gr.addColorStop(0, rgba(o.color || '#ffcf8a', (o.a ?? 0.09)));
    gr.addColorStop(1, rgba(o.color || '#ffcf8a', 0));
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(x, y);
    g.lineTo(x + Math.cos(a - wdt) * len, y + Math.sin(a - wdt) * len);
    g.lineTo(x + Math.cos(a + wdt) * len, y + Math.sin(a + wdt) * len);
    g.closePath(); g.fill();
  }
  g.restore();
}
export function lightCone(g: G, x: number, y: number, w: number, h: number, color: string, a = 0.18) {
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, rgba(color, a)); gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 8, y); g.lineTo(x + w / 2, y + h); g.lineTo(x - w / 2, y + h); g.closePath(); g.fill();
}
export function pool(g: G, x: number, y: number, rx: number, ry: number, color: string, a = 0.3) {
  g.save();
  g.translate(x, y); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  gr.addColorStop(0, rgba(color, a)); gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
  g.restore();
}
/** particles hanging in the air for time-stop shots */
export function frozen(g: G, t: number, o: { n?: number; color?: string; seed?: number; a?: number } = {}) {
  const n = o.n ?? 90;
  g.save();
  for (let i = 0; i < n; i++) {
    const s = (o.seed ?? 3) * 31 + i;
    const x = hash(s) * W, y = hash(s + 1) * H;
    const bob = Math.sin(t * 0.7 + hash(s + 2) * 6) * 5;
    const r = 1.5 + hash(s + 3) * 4.5;
    g.fillStyle = rgba(o.color || '#cfe6ff', (o.a ?? 0.7) * (0.4 + hash(s + 4) * 0.6));
    g.beginPath(); g.arc(x + bob * 0.4, y + bob, r, 0, Math.PI * 2); g.fill();
    if (r > 4) { g.strokeStyle = rgba('#ffffff', 0.5); g.lineWidth = 1.2; g.beginPath(); g.arc(x, y + bob, r + 4, 0, Math.PI * 2); g.stroke(); }
  }
  g.restore();
}
export function speedLines(g: G, t: number, o: { color?: string; n?: number; a?: number; dir?: 'down' | 'up' | 'left' | 'right' } = {}) {
  const n = o.n ?? 44, dir = o.dir ?? 'up';
  g.save();
  g.strokeStyle = rgba(o.color || '#ffffff', o.a ?? 0.3);
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const len = 120 + hash(i + 5) * 380;
    g.lineWidth = 1.5 + hash(i + 8) * 2.5;
    const sp = 1800 + hash(i) * 2000;
    if (dir === 'up' || dir === 'down') {
      const span = H + 600;
      const k = (hash(i + 2) * span + t * sp) % span;
      const y = dir === 'up' ? H + 200 - k : k - 200;
      const x = hash(i + 1) * W;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + (dir === 'up' ? len : -len)); g.stroke();
    } else {
      const span = W + 600;
      const k = (hash(i + 2) * span + t * sp) % span;
      const x = dir === 'left' ? W + 200 - k : k - 200;
      const y = hash(i + 1) * H;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (dir === 'left' ? len : -len), y); g.stroke();
    }
  }
  g.restore();
}
export function shockRing(g: G, x: number, y: number, p: number, r: number, color = '#ffffff', squash = 0.3) {
  if (p <= 0 || p >= 1) return;
  const e = ease.out(p);
  g.save();
  g.translate(x, y); g.scale(1, squash);
  g.strokeStyle = rgba(color, (1 - p) * 0.85);
  g.lineWidth = 10 * (1 - p) + 1;
  g.beginPath(); g.arc(0, 0, r * e, 0, Math.PI * 2); g.stroke();
  g.restore();
}
export function dustBurst(g: G, x: number, y: number, p: number, color: string, n = 14, size = 60) {
  if (p <= 0 || p >= 1) return;
  const e = ease.out(p);
  g.save();
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (hash(i + 3) * Math.PI);
    const d = (60 + hash(i) * 200) * e;
    const r = (size * 0.5 + hash(i + 8) * size) * (0.5 + e * 0.8);
    g.fillStyle = rgba(color, (1 - p) * 0.35);
    g.beginPath(); g.arc(x + Math.cos(a) * d * 1.6, y + Math.sin(a) * d * 0.5 - r * 0.3, r, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
export function sparks(g: G, x: number, y: number, p: number, color = '#ffd54a', n = 16, spread = 260) {
  if (p <= 0 || p >= 1) return;
  const e = ease.out(p);
  g.save();
  g.strokeStyle = rgba(color, 1 - p); g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i) * 0.5;
    const r0 = spread * e * 0.4, r1 = spread * e * (0.7 + hash(i + 4) * 0.3);
    g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.stroke();
  }
  g.restore();
}
export function clouds(g: G, t: number, o: { y0: number; y1: number; n?: number; color?: string; a?: number; speed?: number; seed?: number; x0?: number; x1?: number }) {
  const n = o.n ?? 8, x0 = o.x0 ?? -400, x1 = o.x1 ?? W + 400;
  const R = rng((o.seed ?? 1) * 13 + 5);
  g.save();
  for (let i = 0; i < n; i++) {
    const w = 280 + R() * 420, y = o.y0 + R() * (o.y1 - o.y0), bx = R() * (x1 - x0);
    const x = x0 + ((bx + t * (o.speed ?? 8) * (0.5 + R())) % (x1 - x0));
    g.fillStyle = rgba(o.color || '#ffffff', o.a ?? 0.18);
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.ellipse(x + (k - 2) * w * 0.2, y + Math.sin(k * 1.7) * 14, w * (0.22 + 0.08 * Math.sin(k * 2.1 + 1)), w * 0.1, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}
export function bubbles(g: G, t: number, x: number, y: number, o: { n?: number; rise?: number; spread?: number } = {}) {
  const n = o.n ?? 14;
  g.save();
  for (let i = 0; i < n; i++) {
    const k = ((t * (0.3 + hash(i) * 0.3) + hash(i + 4)) % 1);
    const bx = x + (hash(i + 7) - 0.5) * (o.spread ?? 60) + Math.sin(t * 2 + i) * 8;
    const by = y - k * (o.rise ?? 280);
    g.strokeStyle = rgba('#d8f2ff', 0.7 * (1 - k)); g.lineWidth = 2;
    circle(g, bx, by, 3 + hash(i + 2) * 7, undefined, rgba('#d8f2ff', 0.7 * (1 - k)), 2);
  }
  g.restore();
}
export function flash(g: G, a: number, color = '#ffffff') {
  if (a <= 0.01) return;
  g.fillStyle = rgba(color, clamp(a));
  g.fillRect(0, 0, W, H);
}
export function lensStreak(g: G, x: number, y: number, len = 700, a = 0.35, color = '#ffe0b0') {
  g.save();
  g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(x - len, y, x + len, y);
  gr.addColorStop(0, rgba(color, 0)); gr.addColorStop(0.5, rgba(color, a)); gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr; g.fillRect(x - len, y - 2, len * 2, 4);
  glow(g, x, y, 90, color, a);
  g.restore();
}
