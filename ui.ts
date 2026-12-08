import { G, W, H, S, FONT, text, rrect, line, circle, rgba, clamp, ease, lerp, glow, rng, hash, shade, poly } from './core';

const pop = (p: number) => ease.outBack(clamp(p));
const fade = (p: number, out = 1) => clamp(p * 4) * (out >= 1 ? 1 : clamp((1 - out) * 4 + 0.0));

export function titleCard(g: G, t: number, o: { out?: number } = {}) {
  const fo = o.out ?? 1e9;
  const a = clamp(t / 0.8) * clamp((fo - t) / 0.8);
  g.save();
  g.globalAlpha = a;
  const cx = W / 2;
  const slide = (1 - ease.out(clamp(t / 1.6))) * 30;
  text(g, 'WHAT IF YOUR BONES WERE', cx, 330 - slide, 74, S.cream, { align: 'c', sp: 10, shadow: '#ffb45e', blur: 30 });
  const k = pop((t - 0.7) / 0.9);
  g.save(); g.translate(cx, 560); g.scale(k, k);
  text(g, '10×', 0, 0, 330, S.gold, { align: 'c', sp: 6, shadow: '#ff9a2a', blur: 60, stroke: '#7a3a00', strokeW: 10 });
  g.restore();
  const k2 = clamp((t - 1.6) / 0.8);
  text(g, 'STRONGER?', cx, 790 + (1 - ease.out(k2)) * 20, 124, S.cream, { align: 'c', sp: 18, shadow: '#ffb45e', blur: 30, alpha: k2 });
  g.restore();
}
export function bigLine(g: G, s: string, p: number, o: { y?: number; size?: number; sub?: string; color?: string; fadeOut?: number } = {}) {
  const a = clamp(p * 5) * (o.fadeOut !== undefined ? clamp(o.fadeOut) : 1);
  g.save(); g.globalAlpha = a;
  const y = o.y ?? 540;
  text(g, s, W / 2, y + (1 - ease.out(clamp(p * 3))) * 24, o.size ?? 96, o.color || S.cream, { align: 'c', sp: 8, shadow: '#7ac0ff', blur: 26 });
  if (o.sub) text(g, o.sub, W / 2, y + (o.size ?? 96) * 0.95, 38, S.blueprint, { align: 'c', sp: 6, font: FONT.label, weight: 800, alpha: clamp(p * 3 - 0.8) });
  g.restore();
}
export function badge(g: G, label: string, p: number, o: { x?: number; y?: number; color?: string; size?: number; sub?: string } = {}) {
  if (p <= 0) return;
  const k = pop(p);
  const x = o.x ?? W - 220, y = o.y ?? 190;
  g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = 'rgba(10,8,24,0.72)'; rrect(g, -130, -62, 260, 124, 62); g.fill();
  g.strokeStyle = o.color || S.gold; g.lineWidth = 5; rrect(g, -130, -62, 260, 124, 62); g.stroke();
  text(g, label, 0, o.sub ? -10 : 0, o.size ?? 82, o.color || S.gold, { align: 'c', shadow: o.color || S.gold, blur: 24 });
  if (o.sub) text(g, o.sub, 0, 36, 22, S.cream, { align: 'c', font: FONT.label, weight: 900, sp: 3 });
  g.restore();
}
export function readout(g: G, label: string, value: string, x: number, y: number, p: number, o: { color?: string; align?: 'l' | 'c' | 'r'; w?: number } = {}) {
  if (p <= 0) return;
  const k = clamp(p * 3);
  g.save(); g.globalAlpha = k; g.translate(0, (1 - ease.out(k)) * 14);
  const w = o.w ?? 420;
  const bx = o.align === 'c' ? x - w / 2 : o.align === 'r' ? x - w : x;
  g.fillStyle = 'rgba(8,8,22,0.72)'; rrect(g, bx, y - 44, w, 88, 14); g.fill();
  g.fillStyle = o.color || S.gold; g.fillRect(bx, y - 44, 8, 88);
  text(g, label, bx + 30, y - 20, 22, S.cream, { font: FONT.label, weight: 900, sp: 3 });
  text(g, value, bx + 30, y + 14, 44, o.color || S.gold, { shadow: o.color || S.gold, blur: 14 });
  g.restore();
}
export function callout(g: G, x: number, y: number, tx: number, ty: number, label: string, p: number, o: { color?: string; sub?: string; align?: 'l' | 'r' } = {}) {
  if (p <= 0) return;
  const k = clamp(p * 2.2);
  const c = o.color || S.blueprint;
  g.save(); g.globalAlpha = clamp(p * 4);
  g.strokeStyle = c; g.lineWidth = 3;
  g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, tx, ease.out(k)), lerp(y, ty, ease.out(k))); g.stroke();
  circle(g, x, y, 7, c);
  const w = Math.max(210, label.length * 22 + 50);
  const bx = o.align === 'r' ? tx - w : tx;
  g.fillStyle = 'rgba(6,16,40,0.85)'; rrect(g, bx, ty - 34, w, o.sub ? 82 : 58, 10); g.fill();
  g.strokeStyle = c; g.lineWidth = 2.5; rrect(g, bx, ty - 34, w, o.sub ? 82 : 58, 10); g.stroke();
  text(g, label, bx + 20, ty - 8, 30, S.cream, { font: FONT.label, weight: 900, sp: 2 });
  if (o.sub) text(g, o.sub, bx + 20, ty + 26, 22, c, { font: FONT.label, weight: 800, sp: 1 });
  g.restore();
}
export function dimension(g: G, x1: number, y1: number, x2: number, y2: number, label: string, p: number, color = S.gold) {
  if (p <= 0) return;
  const k = ease.out(clamp(p * 2));
  g.save(); g.globalAlpha = clamp(p * 4);
  const ex = lerp(x1, x2, k), ey = lerp(y1, y2, k);
  g.strokeStyle = color; g.lineWidth = 4; g.setLineDash([14, 8]);
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(ex, ey); g.stroke(); g.setLineDash([]);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  [[x1, y1, 1], [ex, ey, -1]].forEach(([px, py, sg]: any) => {
    g.beginPath(); g.moveTo(px + Math.cos(ang + 2.6 * sg + (sg < 0 ? Math.PI : 0) * 0) * 16, py + Math.sin(ang + 2.6 * sg) * 16); g.lineTo(px, py); g.stroke();
  });
  const mx = (x1 + ex) / 2, my = (y1 + ey) / 2;
  const kk = pop((p - 0.4) * 2);
  g.translate(mx + 56, my); g.scale(kk, kk);
  g.fillStyle = 'rgba(8,8,22,0.8)'; rrect(g, -70, -34, 140, 68, 14); g.fill();
  text(g, label, 0, 0, 44, color, { align: 'c', shadow: color, blur: 12 });
  g.restore();
}
export function dataCard(g: G, o: { title: string; value: number; unit?: string; x: number; y: number; w?: number; h?: number; p: number; curve?: number[]; fmt?: (v: number) => string; color?: string }) {
  if (o.p <= 0) return;
  const w = o.w ?? 560, h = o.h ?? 330, k = pop(o.p * 1.5);
  g.save(); g.translate(o.x + w / 2, o.y + h / 2); g.scale(k, k); g.translate(-w / 2, -h / 2);
  g.fillStyle = 'rgba(8,10,30,0.82)'; rrect(g, 0, 0, w, h, 24); g.fill();
  g.strokeStyle = rgba(o.color || S.gold, 0.7); g.lineWidth = 3; rrect(g, 0, 0, w, h, 24); g.stroke();
  text(g, o.title, 34, 48, 26, S.cream, { font: FONT.label, weight: 900, sp: 4 });
  const v = o.value * ease.out(clamp(o.p * 1.2));
  const str = o.fmt ? o.fmt(v) : Math.round(v).toLocaleString();
  text(g, str, 34, 130, 96, o.color || S.gold, { shadow: o.color || S.gold, blur: 20 });
  if (o.unit) text(g, o.unit, 34 + (str.length * 52), 150, 34, S.cream, { font: FONT.label, weight: 900 });
  if (o.curve) {
    const cx = 34, cy = h - 40, cw = w - 68, ch = 100;
    const mx = Math.max(...o.curve);
    g.strokeStyle = o.color || S.gold; g.lineWidth = 5; g.lineJoin = 'round';
    g.beginPath();
    const n = Math.floor(o.curve.length * clamp(o.p * 1.1));
    for (let i = 0; i < Math.max(2, n); i++) { const x = cx + (cw * i) / (o.curve.length - 1), y = cy - (ch * o.curve[i]) / mx; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
  }
  g.restore();
}
export function compareBars(g: G, items: { label: string; value: number; color: string; unit?: string }[], x: number, y: number, w: number, p: number, o: { rowH?: number; sqrt?: boolean } = {}) {
  const rh = o.rowH ?? 86;
  const mx = Math.max(...items.map((i) => i.value));
  items.forEach((it, i) => {
    const pp = clamp(p * (items.length + 1.2) - i);
    if (pp <= 0) return;
    const yy = y + i * rh;
    const frac = (o.sqrt ? Math.sqrt(it.value / mx) : it.value / mx) * ease.out(pp);
    g.save(); g.globalAlpha = clamp(pp * 3);
    text(g, it.label, x, yy + 18, 28, S.cream, { font: FONT.label, weight: 900, sp: 2 });
    g.fillStyle = 'rgba(255,255,255,0.08)'; rrect(g, x, yy + 40, w, 26, 13); g.fill();
    g.fillStyle = it.color; g.shadowColor = it.color; g.shadowBlur = 16; rrect(g, x, yy + 40, Math.max(26, w * frac), 26, 13); g.fill();
    g.shadowBlur = 0;
    text(g, `${Math.round(it.value * ease.out(pp)).toLocaleString()} ${it.unit ?? ''}`, x + w + 24, yy + 53, 34, it.color, { shadow: it.color, blur: 10 });
    g.restore();
  });
}

/** cross-section of a long bone: cortical ring + spongy lattice + marrow */
export function boneSection(g: G, x: number, y: number, r: number, p: number, o: { thick?: number; color?: string; t?: number } = {}) {
  const th = (o.thick ?? 0.26) * r;
  const c = o.color || '#f2ead8';
  g.save(); g.translate(x, y); g.globalAlpha = clamp(p * 2);
  glow(g, 0, 0, r * 1.5, '#8fd0ff', 0.25);
  const sc = ease.out(clamp(p * 1.4));
  g.scale(sc, sc);
  g.fillStyle = '#0a2a52'; circle(g, 0, 0, r, '#0a2a52');
  g.save(); g.beginPath(); g.arc(0, 0, r - th, 0, Math.PI * 2); g.clip();
  const R = rng(5);
  g.strokeStyle = rgba(c, 0.55); g.lineWidth = 3.4;
  for (let i = 0; i < 70; i++) {
    const a = R() * Math.PI * 2, d = R() * r, a2 = a + (R() - 0.5) * 2.4, d2 = R() * r;
    g.beginPath(); g.moveTo(Math.cos(a) * d, Math.sin(a) * d); g.lineTo(Math.cos(a2) * d2, Math.sin(a2) * d2); g.stroke();
  }
  g.restore();
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.arc(0, 0, r - th, 0, Math.PI * 2, true);
  g.fillStyle = c; g.fill('evenodd');
  g.strokeStyle = 'rgba(120,90,50,0.35)'; g.lineWidth = 2;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.arc(0, 0, r - (th * i) / 4, 0, Math.PI * 2); g.stroke(); }
  g.restore();
}

export function chain(g: G, x: number, y: number, items: { label: string; w: number; color: string; h?: number }[], p: number, o: { snapAt?: number; snapP?: number; strain?: number; t?: number } = {}) {
  const n = items.length, gap = 250;
  const x0 = x - ((n - 1) * gap) / 2;
  const shake = (o.strain ?? 0) * Math.sin((o.t ?? 0) * 60) * 2;
  items.forEach((it, i) => {
    const pp = clamp(p * (n + 1) - i);
    if (pp <= 0) return;
    const cx = x0 + i * gap + shake;
    const broken = o.snapAt === i && (o.snapP ?? 0) > 0;
    const sp = o.snapAt !== undefined && (o.snapP ?? 0) > 0 ? ease.out(clamp(o.snapP ?? 0)) : 0;
    const off = i < (o.snapAt ?? 99) ? -sp * 60 : i > (o.snapAt ?? -1) ? sp * 60 : 0;
    g.save(); g.globalAlpha = clamp(pp * 3); g.translate(cx + off, y);
    const lw = it.w, lh = it.h ?? 54 + it.w * 0.6;
    g.strokeStyle = it.color; g.lineWidth = lw; g.shadowColor = it.color; g.shadowBlur = i === 0 ? 30 : 10;
    if (broken) {
      g.beginPath(); g.ellipse(0, 0, 118, lh, 0, 0.5, Math.PI * 2 - 0.5); g.stroke();
    } else { rrect(g, -118, -lh, 236, lh * 2, lh); g.stroke(); }
    g.shadowBlur = 0;
    text(g, it.label, 0, lh + 62, 23, S.cream, { align: 'c', font: FONT.label, weight: 900, sp: 3 });
    g.restore();
    if (i < n - 1 && !(o.snapAt === i && (o.snapP ?? 0) > 0.2)) { /* links overlap visually */ }
  });
}

export function pedigree(g: G, x: number, y: number, p: number) {
  const gens = [
    [{ f: 1, a: 0 }, { f: 0, a: 1 }],
    [{ f: 1, a: 1 }, { f: 0, a: 0 }, { f: 1, a: 1 }, { f: 0, a: 1 }],
    [{ f: 0, a: 1 }, { f: 1, a: 1 }, { f: 0, a: 0 }, { f: 1, a: 1 }, { f: 0, a: 0 }, { f: 1, a: 1 }, { f: 0, a: 0 }, { f: 1, a: 1 }],
  ];
  let idx = 0;
  const total = 14;
  const pos: number[][][] = gens.map((gr, gi) => gr.map((_, i) => [x + (i - (gr.length - 1) / 2) * (gi === 0 ? 220 : gi === 1 ? 190 : 130), y + gi * 190]));
  g.save();
  g.lineWidth = 4; g.strokeStyle = rgba(S.blueprint, 0.8);
  [[0, 0, 1, 0], [0, 0, 1, 1], [0, 1, 1, 2], [0, 1, 1, 3]].forEach(([a, b, c, d]) => void [a, b, c, d]);
  // connectors
  const conn = (a: number[], b: number[], ap: number) => {
    if (ap <= 0) return;
    g.globalAlpha = clamp(ap * 3);
    g.beginPath(); g.moveTo(a[0], a[1] + 34); g.lineTo(a[0], a[1] + 90); g.lineTo(b[0], b[1] - 90 + 190 - 190 + 0); g.lineTo(b[0], b[1] - 34); g.stroke();
  };
  gens.forEach((gr, gi) => {
    gr.forEach((m, i) => {
      const k = clamp(p * total - idx); idx++;
      if (k <= 0) return;
      const [px, py] = pos[gi][i];
      g.save(); g.globalAlpha = clamp(k * 3); g.translate(px, py); g.scale(pop(k), pop(k));
      g.lineWidth = 5; g.strokeStyle = S.blueprint; g.fillStyle = m.a ? S.gold : 'rgba(10,30,60,0.9)';
      if (m.a) { g.shadowColor = S.gold; g.shadowBlur = 18; }
      if (m.f) { circle(g, 0, 0, 34, g.fillStyle as string, S.blueprint, 5); } else { rrect(g, -32, -32, 64, 64, 6); g.fill(); g.stroke(); }
      g.restore();
      if (gi > 0) conn(pos[gi - 1][Math.floor(i / 2)], [px, py], k);
    });
  });
  g.restore();
}

/** skull with brain that sloshes: hit 0..1 */
export function skullBrain(g: G, x: number, y: number, r: number, t: number, hit: number, o: { shock?: number } = {}) {
  g.save(); g.translate(x, y);
  // skull
  g.shadowColor = '#bfe8ff'; g.shadowBlur = 24;
  g.fillStyle = '#eef7ff';
  g.beginPath(); g.ellipse(0, 0, r, r * 0.9, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(r * 0.28, r * 0.88, r * 0.46, r * 0.26, 0, 0, Math.PI * 2); g.fill();
  g.shadowBlur = 0;
  g.fillStyle = '#0a2a52';
  g.beginPath(); g.ellipse(0, -r * 0.02, r * 0.84, r * 0.74, 0, 0, Math.PI * 2); g.fill();
  // brain, sloshing toward front wall and bouncing back
  const sl = hit > 0 ? Math.sin(t * 20) * Math.exp(-t * 3.2) : 0;
  const bx = sl * r * 0.2, sq = 1 - Math.abs(sl) * 0.2;
  g.translate(bx, 0); g.scale(sq, 1 / sq);
  const col = Math.abs(sl) > 0.45 ? '#ff6a6a' : '#ff9ab0';
  g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 16;
  g.beginPath(); g.ellipse(0, -r * 0.04, r * 0.66, r * 0.54, 0, 0, Math.PI * 2); g.fill();
  g.shadowBlur = 0;
  g.strokeStyle = 'rgba(120,20,50,0.5)'; g.lineWidth = 4; g.lineCap = 'round';
  [[-0.4, -0.2, 0.0, -0.4], [0.0, -0.4, 0.4, -0.2], [-0.35, 0.1, 0.1, 0.0], [0.1, 0.0, 0.4, 0.15], [-0.1, -0.1, -0.1, 0.25]].forEach(([a, b, c, d]) => {
    g.beginPath(); g.moveTo(a * r, b * r); g.quadraticCurveTo((a + c) * r * 0.5, (b + d) * r * 0.5 - 14, c * r, d * r); g.stroke();
  });
  g.restore();
  void o;
}

export function endScreen(g: G, t: number) {
  const a = clamp(t / 1.2);
  g.save(); g.globalAlpha = a;
  const k = clamp(t / 1.6);
  text(g, 'Would you take 10× stronger bones?', W / 2, 180 - (1 - ease.out(k)) * 20, 80, S.cream, { align: 'c', font: FONT.serif, italic: true, weight: 900, shadow: '#ffb45e', blur: 30 });
  const kb = pop((t - 1.6) / 0.7);
  g.save(); g.translate(W / 2 - 250, 300); g.scale(kb, kb);
  g.fillStyle = 'rgba(10,8,24,0.78)'; rrect(g, -270, -50, 540, 100, 50); g.fill();
  g.strokeStyle = S.gold; g.lineWidth = 4; rrect(g, -270, -50, 540, 100, 50); g.stroke();
  text(g, 'Tell us in the comments', 0, 2, 36, S.cream, { align: 'c', font: FONT.label, weight: 900 });
  g.restore();
  const ks = pop((t - 2.1) / 0.7);
  g.save(); g.translate(W / 2 + 330, 300); g.scale(ks, ks);
  g.fillStyle = '#e63b3b'; rrect(g, -200, -50, 400, 100, 50); g.fill();
  text(g, 'SUBSCRIBE', 0, 2, 44, '#fff', { align: 'c', sp: 4 });
  g.restore();
  g.restore();
}
void H; void fade; void hash; void shade; void poly;
