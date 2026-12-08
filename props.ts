import { G, S, Mood, line, circle, rrect, poly, shade, rgba, glow, text, clamp } from './core';

export function block(g: G, x: number, y: number, w: number, h: number, c: string, top?: string) {
  g.fillStyle = c; g.fillRect(x, y - h, w, h);
  g.fillStyle = top || shade(c, 0.22); g.fillRect(x - 4, y - h - 8, w + 8, 12);
  const gr = g.createLinearGradient(0, y - h, 0, y);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)');
  g.fillStyle = gr; g.fillRect(x, y - h, w, h);
}
export function bench(g: G, M: Mood, x: number, y: number) {
  const c = shade(M.floor, 0.2);
  g.fillStyle = shade('#8a6048', -0.45); g.fillRect(x, y - 96, 260, 16); g.fillRect(x, y - 190, 260, 14); g.fillRect(x + 8, y - 190, 10, 100); g.fillRect(x + 242, y - 190, 10, 100);
  g.fillStyle = c; g.fillRect(x + 14, y - 82, 12, 80); g.fillRect(x + 234, y - 82, 12, 80);
}
export function wallBlock(g: G, M: Mood, x: number, y: number, w: number, h: number) {
  block(g, x, y, w, h, shade(M.wall, 0.05), shade(M.wall, 0.35));
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2;
  for (let yy = y - h + 40; yy < y; yy += 40) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
}
export function bike(g: G, x: number, y: number, c = '#c9c2d6', rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  const r = 50;
  [-72, 72].forEach((wx) => { circle(g, wx, -r, r, undefined, shade(S.ink, 0.1), 8); circle(g, wx, -r, r - 8, undefined, rgba(c, 0.25), 2); circle(g, wx, -r, 7, c); });
  line(g, -72, -r, -10, -r - 70, 7, c); line(g, -10, -r - 70, 52, -r - 76, 7, c); line(g, 52, -r - 76, 72, -r, 7, c);
  line(g, -10, -r - 70, 14, -r, 7, c); line(g, 14, -r, -72, -r, 6, c); line(g, 52, -r - 76, 44, -r - 108, 6, c); line(g, 36, -r - 108, 62, -r - 108, 7, S.ink);
  line(g, -22, -r - 82, 4, -r - 82, 9, S.ink);
  g.restore();
}
export function skateboard(g: G, x: number, y: number, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  rrect(g, -70, -26, 140, 12, 6); g.fillStyle = '#f2c21a'; g.fill();
  circle(g, -44, -8, 9, S.ink); circle(g, 44, -8, 9, S.ink);
  g.restore();
}
export function barbell(g: G, x: number, y: number, o: { plates?: number; w?: number; bend?: number; col?: string } = {}) {
  const w = o.w ?? 640, n = o.plates ?? 3, bend = o.bend ?? 0;
  g.save();
  g.strokeStyle = '#c8ccd8'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - w / 2, y - bend * 0.3); g.quadraticCurveTo(x, y + bend, x + w / 2, y - bend * 0.3); g.stroke();
  [-1, 1].forEach((sd) => {
    for (let i = 0; i < n; i++) {
      const px = x + sd * (w / 2 - 70 - i * 26);
      const ph = 170 - i * 24;
      g.fillStyle = shade(o.col || '#2c2a3a', i * 0.06); rrect(g, px - 11, y - bend * 0.3 - ph / 2, 22, ph, 5); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2; g.strokeRect(px - 11, y - bend * 0.3 - ph / 2, 22, ph);
    }
  });
  g.restore();
}
export function bathScale(g: G, x: number, y: number, val: string, a = 1) {
  g.save(); g.globalAlpha *= a;
  rrect(g, x - 120, y - 30, 240, 30, 10); g.fillStyle = '#d6d2e0'; g.fill();
  rrect(g, x - 56, y - 26, 112, 22, 6); g.fillStyle = '#10141e'; g.fill();
  text(g, val, x, y - 15, 20, '#8fffb0', { font: 'monospace', align: 'c' });
  g.restore();
}
export function hospBed(g: G, M: Mood, x: number, y: number) {
  g.fillStyle = shade('#aab8c8', -0.45); g.fillRect(x, y - 150, 14, 120); g.fillRect(x + 500, y - 190, 14, 160);
  g.fillStyle = shade('#aab8c8', -0.3); g.fillRect(x + 8, y - 130, 504, 22);
  g.fillStyle = '#e4eaf2'; rrect(g, x + 12, y - 160, 494, 36, 14); g.fill();
  g.fillStyle = shade(M.key, -0.1); g.globalAlpha = 0.1; g.fillRect(x + 12, y - 160, 494, 36); g.globalAlpha = 1;
  g.fillStyle = '#c8d4e4'; g.fillRect(x + 40, y - 110, 12, 80); g.fillRect(x + 470, y - 110, 12, 80);
  circle(g, x + 62, y - 26, 12, '#14202e'); circle(g, x + 462, y - 26, 12, '#14202e');
}
export function monitor(g: G, x: number, y: number, t: number, o: { color?: string; hr?: number; flat?: boolean; w?: number } = {}) {
  const w = o.w ?? 230, h = 150;
  g.fillStyle = '#0c1018'; rrect(g, x - 6, y - 6, w + 12, h + 12, 10); g.fill();
  g.fillStyle = '#04100c'; g.fillRect(x, y, w, h);
  const col = o.color || '#6bff9a';
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = col; g.lineWidth = 3; g.shadowColor = col; g.shadowBlur = 10; g.beginPath();
  const hr = o.hr ?? 1.2;
  for (let i = 0; i <= w; i += 3) {
    const ph = ((i / w) * 3 - t * hr * 1) % 1;
    const p = (ph + 1) % 1;
    let v = 0;
    if (!o.flat) { if (p > 0.1 && p < 0.14) v = -10; else if (p > 0.2 && p < 0.23) v = 56; else if (p >= 0.23 && p < 0.27) v = -30; else if (p > 0.4 && p < 0.5) v = -14 * Math.sin(((p - 0.4) / 0.1) * Math.PI); }
    const yy = y + h / 2 - v;
    i === 0 ? g.moveTo(x + i, yy) : g.lineTo(x + i, yy);
  }
  g.stroke(); g.restore();
  line(g, x + w / 2, y + h + 6, x + w / 2, y + h + 70, 10, '#2a3240');
}
export function car(g: G, x: number, y: number, c: string, o: { f?: 1 | -1; crush?: number } = {}) {
  g.save(); g.translate(x, y); g.scale(o.f ?? 1, 1);
  const cr = o.crush ?? 0;
  g.fillStyle = c;
  poly(g, [[-190, -44], [-180, -96], [-110, -110], [-60, -170], [60, -170], [120, -112], [190 - cr, -100], [196 - cr, -50 - cr * 0.1], [190 - cr, -34]]);
  g.fill();
  g.fillStyle = 'rgba(160,200,255,0.55)';
  poly(g, [[-96, -112], [-52, -158], [-6, -158], [-6, -112]]); g.fill();
  poly(g, [[6, -112], [6, -158], [56, -158], [100, -112]]); g.fill();
  g.fillStyle = shade(c, -0.4); g.fillRect(-196, -48, 20, 10);
  [-118, 118].forEach((wx) => { circle(g, wx, -34, 34, S.ink); circle(g, wx, -34, 16, '#8a8a9a'); });
  g.restore();
}
export function pole(g: G, x: number, y: number, h = 300, c = '#c9c2d6') {
  line(g, x, y, x, y - h, 16, shade(c, -0.4), 'butt');
  g.fillStyle = shade(c, -0.1); g.fillRect(x - 6, y - h, 6, h);
  g.fillStyle = '#d64a33'; g.fillRect(x - 8, y - h + 40, 16, 30); g.fillRect(x - 8, y - h + 100, 16, 30);
}
export function phone(g: G, x: number, y: number, s = 1, rot = 0, screen = '#6a98ff') {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = '#0a0a12'; rrect(g, -18, -32, 36, 64, 6); g.fill();
  g.fillStyle = screen; rrect(g, -15, -28, 30, 54, 3); g.fill();
  circle(g, 0, -29, 2, '#444');
  g.restore();
}
export function ball(g: G, x: number, y: number, r = 20, c = '#8a5a3a') {
  circle(g, x, y, r, c);
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2;
  g.beginPath(); g.ellipse(x, y, r * 0.5, r * 0.28, 0.2, 0, Math.PI * 2); g.stroke();
}
export function bricks(g: G, x: number, y: number, n: number, c = '#b8583c') {
  for (let i = 0; i < n; i++) {
    g.fillStyle = shade(c, (i % 2) * 0.08 - 0.1); g.fillRect(x - 80, y - (i + 1) * 30, 160, 28);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 80, y - (i + 1) * 30 + 24, 160, 4);
  }
}
export function chair(g: G, M: Mood, x: number, y: number, broken = 0) {
  const c = shade('#8a6048', -0.4);
  g.save(); g.translate(x, y);
  g.fillStyle = c; g.fillRect(-4, -178, 14, 100);
  g.save(); g.rotate(broken * 0.12); g.fillRect(-4, -92, 100, 16); g.restore();
  g.fillRect(0, -80, 12, 80 - broken * 28); g.fillRect(80, -80, 12, 80);
  g.restore(); void M;
}
export function door(g: G, M: Mood, x: number, y: number, w = 200, h = 380) {
  g.fillStyle = shade(M.wall, -0.5); g.fillRect(x - 12, y - h - 12, w + 24, h + 12);
  g.fillStyle = shade('#8a6048', -0.35); g.fillRect(x, y - h, w, h);
  g.fillStyle = 'rgba(0,0,0,0.2)'; rrect(g, x + 24, y - h + 30, w - 48, 150, 6); g.fill(); rrect(g, x + 24, y - h + 210, w - 48, 140, 6); g.fill();
  circle(g, x + w - 24, y - h / 2, 8, M.practical);
}
export function cone(g: G, x: number, y: number) {
  poly(g, [[x - 22, y], [x + 22, y], [x + 8, y - 60], [x - 8, y - 60]], '#ff7a2a');
  g.fillStyle = '#fff'; g.fillRect(x - 15, y - 34, 30, 8);
}
export function crowd(g: G, M: Mood, x0: number, x1: number, y: number, seed: number, s = 0.5) {
  for (let x = x0; x < x1; x += 70 * s + (Math.sin(x + seed) + 1) * 14 * s) {
    const hh = 90 * s + (Math.sin(x * 1.7 + seed) + 1) * 14 * s;
    g.fillStyle = shade(M.dark, -0.3);
    circle(g, x, y - hh - 18 * s, 17 * s, g.fillStyle as string);
    rrect(g, x - 26 * s, y - hh, 52 * s, hh + 600, 20 * s); g.fill();
  }
}
export function nightGlowRect(g: G, x: number, y: number, w: number, h: number, c: string, a = 0.5) {
  glow(g, x + w / 2, y + h / 2, Math.max(w, h) * 0.9, c, a);
}
void clamp;
