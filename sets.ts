import { G, W, H, GY, Mood, S, rgba, shade, mix, rng, hash, glow, rrect, line, circle, poly, vgrad, sky, layer, hex, text, FONT } from './core';
import { Env, stars, clouds, godRays, lightCone, pool, dust } from './fx';

const BIG = 3200;
export type SetFn = (g: G, e: Env, o: any) => void;

function skyline(g: G, o: { x0: number; x1: number; base: number; seed: number; hmin: number; hmax: number; wmin?: number; wmax?: number; color: string; lit?: string; litP?: number }) {
  const R = rng(o.seed);
  let x = o.x0;
  while (x < o.x1) {
    const w = (o.wmin ?? 80) + R() * ((o.wmax ?? 190) - (o.wmin ?? 80));
    const h = o.hmin + R() * (o.hmax - o.hmin);
    g.fillStyle = o.color;
    g.fillRect(x, o.base - h, w + 1, h + 2000);
    if (R() > 0.6) g.fillRect(x + w * 0.4, o.base - h - 24, 6, 26);
    if (o.lit) {
      const cols = Math.floor(w / 22), rows = Math.floor(h / 30);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++)
          if (R() < (o.litP ?? 0.25)) {
            g.fillStyle = rgba(o.lit, 0.55 + R() * 0.4);
            g.fillRect(x + 8 + c * 22, o.base - h + 12 + r * 30, 10, 14);
          } else R();
    }
    x += w + R() * 6;
  }
}
function windowBox(g: G, x: number, y: number, w: number, h: number, o: { sky: [string, string]; frame?: string; cols?: number; rows?: number; stars?: boolean; t?: number; sun?: [number, number, string, number]; skyl?: boolean }) {
  g.fillStyle = o.frame || '#150f20';
  rrect(g, x - 14, y - 14, w + 28, h + 28, 6); g.fill();
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, o.sky[0]); gr.addColorStop(1, o.sky[1]);
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (o.stars) stars(g, o.t || 0, { n: 40, x0: x, x1: x + w, y0: y, y1: y + h * 0.7, seed: 8 });
  if (o.sun) glow(g, o.sun[0], o.sun[1], o.sun[3], o.sun[2], 0.9);
  if (o.skyl) skyline(g, { x0: x, x1: x + w, base: y + h, seed: 21, hmin: 40, hmax: 150, wmin: 40, wmax: 80, color: rgba('#0a0d1e', 0.9), lit: '#ffd58a', litP: 0.2 });
  g.restore();
  g.strokeStyle = o.frame || '#150f20'; g.lineWidth = 9;
  const cols = o.cols ?? 2, rows = o.rows ?? 2;
  for (let i = 1; i < cols; i++) { g.beginPath(); g.moveTo(x + (w * i) / cols, y); g.lineTo(x + (w * i) / cols, y + h); g.stroke(); }
  for (let i = 1; i < rows; i++) { g.beginPath(); g.moveTo(x, y + (h * i) / rows); g.lineTo(x + w, y + (h * i) / rows); g.stroke(); }
  g.fillStyle = shade(o.frame || '#150f20', 0.2);
  g.fillRect(x - 24, y + h + 10, w + 48, 12);
}
function spill(g: G, M: Mood, x: number, w: number, ytop: number, a = 0.14, color?: string) {
  const gr = g.createLinearGradient(0, ytop, 0, GY + 330);
  gr.addColorStop(0, rgba(color || M.key, a)); gr.addColorStop(1, rgba(color || M.key, 0));
  g.fillStyle = gr;
  poly(g, [[x + 30, ytop], [x + w - 30, ytop], [x + w - 520, GY + 330], [x - 600, GY + 330]]);
  g.fill();
}
function wallFloor(g: G, M: Mood, wallY = GY - 100, wallC?: string, floorC?: string) {
  const wc = wallC || shade(M.wall, -0.25), fc = floorC || shade(M.floor, -0.1);
  const gr = g.createLinearGradient(0, -400, 0, wallY);
  gr.addColorStop(0, shade(wc, -0.25)); gr.addColorStop(1, wc);
  g.fillStyle = gr; g.fillRect(-BIG, -BIG, W + BIG * 2, BIG + wallY);
  const fg = g.createLinearGradient(0, wallY, 0, H + 500);
  fg.addColorStop(0, shade(fc, 0.05)); fg.addColorStop(1, shade(fc, -0.35));
  g.fillStyle = fg; g.fillRect(-BIG, wallY, W + BIG * 2, H + BIG);
  g.fillStyle = shade(wc, -0.35); g.fillRect(-BIG, wallY - 22, W + BIG * 2, 22);
  g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2;
  for (let k = 1; k < 9; k++) {
    const y = wallY + Math.pow(k, 1.7) * 14;
    g.beginPath(); g.moveTo(-BIG, y); g.lineTo(W + BIG, y); g.stroke();
  }
}
function vignetteWall(g: G, x: number, y: number, w: number, h: number) {
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
}
function tree(g: G, x: number, base: number, h: number, c: string) {
  line(g, x, base, x, base - h * 0.5, h * 0.06, shade(c, -0.5));
  g.fillStyle = c;
  circle(g, x, base - h * 0.7, h * 0.34, c);
  circle(g, x - h * 0.22, base - h * 0.56, h * 0.24, c);
  circle(g, x + h * 0.24, base - h * 0.58, h * 0.26, c);
}
function lamp(g: G, M: Mood, x: number, base: number, h = 330, on = true) {
  line(g, x, base, x, base - h, 9, shade(M.dark, 0.1));
  line(g, x, base - h, x + 42, base - h - 4, 7, shade(M.dark, 0.1));
  g.fillStyle = M.practical;
  rrect(g, x + 30, base - h - 4, 30, 12, 5); g.fill();
  if (on) { glow(g, x + 45, base - h + 6, 220, M.practical, 0.5); lightCone(g, x + 45, base - h + 10, 340, h + 20, M.practical, 0.2); }
}

// -------------------------------------------------------------------------------------------
export const SETS: Record<string, SetFn> = {
  room(g, e, o) {
    const M = e.M;
    wallFloor(g, M);
    // wallpaper stripes
    g.fillStyle = 'rgba(255,255,255,0.025)';
    for (let x = -300; x < W + 300; x += 90) g.fillRect(x, -300, 38, GY - 80 + 300);
    const night = (o.win || 'night') === 'night';
    const morning = o.win === 'morning';
    const wsky: [string, string] = night ? ['#070b22', '#233470'] : morning ? ['#6a88c8', '#ffc88a'] : ['#6aa6e6', '#f4e0b8'];
    windowBox(g, 1290, 150, 400, 360, { sky: wsky, stars: night, t: e.t, sun: night ? [1560, 230, '#dfe8ff', 80] : [1420, 440, '#fff0c0', 240], skyl: true, frame: shade(M.wall, -0.55), cols: 2, rows: 2 });
    spill(g, M, 1290, 400, 520, night ? 0.12 : 0.2, night ? '#9fb8ff' : '#ffcf90');
    // curtains
    g.fillStyle = shade(M.wall, -0.1);
    poly(g, [[1240, 120], [1320, 120], [1300, 560], [1230, 560]]); g.fill();
    poly(g, [[1700, 120], [1760, 120], [1770, 560], [1690, 560]]); g.fill();
    // poster
    g.fillStyle = shade(M.wall, 0.12); rrect(g, 880, 190, 170, 240, 6); g.fill();
    g.fillStyle = rgba(S.gold, 0.55); circle(g, 965, 290, 40, rgba(S.gold, 0.55));
    g.fillStyle = shade(M.wall, -0.2); poly(g, [[880, 430], [930, 340], [980, 400], [1020, 330], [1050, 430]]); g.fill();
    // shelf
    g.fillStyle = shade(M.wall, -0.4); g.fillRect(560, 260, 240, 12);
    [[580, 32, '#d64a33'], [630, 24, '#3fb950'], [670, 30, '#f2c21a'], [720, 26, '#8a5ad6']].forEach(([x, h, c]: any) => { g.fillStyle = shade(c, -0.35); g.fillRect(x, 260 - h, 22, h); });
    // bed
    if (o.bed !== false) {
      g.fillStyle = shade(M.wall, -0.45); g.fillRect(100, GY - 330, 36, 270);
      g.fillStyle = shade(M.floor, -0.2); g.fillRect(130, GY - 150, 640, 90);
      g.fillStyle = '#d9d2e6'; rrect(g, 138, GY - 172, 640, 34, 12); g.fill();
      g.fillStyle = shade(M.wall, -0.5); g.fillRect(740, GY - 120, 34, 60);
      g.fillStyle = shade(M.floor, -0.5); g.fillRect(110, GY - 80, 30, 24); g.fillRect(740, GY - 80, 30, 24);
      g.fillStyle = '#e8e2f2'; rrect(g, 150, GY - 208, 150, 44, 22); g.fill();
    }
    // nightstand + clock
    g.fillStyle = shade(M.wall, -0.45); g.fillRect(820, GY - 190, 150, 130);
    g.fillStyle = shade(M.wall, -0.3); g.fillRect(810, GY - 200, 170, 16);
    if (o.clock) {
      g.fillStyle = '#10080c'; rrect(g, 850, GY - 260, 96, 54, 6); g.fill();
      glow(g, 898, GY - 233, 90, '#ff4a3a', 0.35);
      text(g, o.clock, 898, GY - 233, 26, '#ff5a46', { font: 'monospace', weight: 700, align: 'c', shadow: '#ff3a2a', blur: 10 });
    } else {
      g.fillStyle = shade(M.wall, 0.1); g.fillRect(880, GY - 250, 50, 50);
    }
    // desk
    g.fillStyle = shade(M.wall, -0.5); g.fillRect(1180, GY - 250, 560, 18); g.fillRect(1200, GY - 232, 18, 150); g.fillRect(1700, GY - 232, 18, 150);
    g.fillStyle = '#1a1730'; rrect(g, 1380, GY - 312, 130, 62, 4); g.fill();
    glow(g, 1445, GY - 280, 130, '#9fc4ff', night ? 0.35 : 0.15);
    vignetteWall(g, -BIG, -400, W + BIG * 2, 700);
  },

  kitchen(g, e, o) {
    const M = e.M;
    wallFloor(g, M, GY - 100, shade('#7a5a6e', -0.45), shade('#4a3340', -0.1));
    // tiles
    g.fillStyle = 'rgba(255,255,255,0.05)';
    for (let x = -400; x < W + 400; x += 80) g.fillRect(x, 300, 2, 380);
    for (let y = 300; y < 680; y += 80) g.fillRect(-400, y, W + 800, 2);
    windowBox(g, 760, 140, 420, 300, { sky: ['#78a8e0', '#ffe6bd'], sun: [1000, 360, '#fff2c8', 240], frame: shade(M.wall, -0.5), skyl: true, cols: 2, rows: 1 });
    spill(g, M, 760, 420, 440, 0.2, '#ffd9a0');
    // upper cabinets
    g.fillStyle = shade('#6b4a5a', -0.35);
    for (let i = 0; i < 3; i++) { rrect(g, 80 + i * 210, 120, 195, 220, 6); g.fill(); line(g, 80 + i * 210 + 180, 260, 80 + i * 210 + 180, 300, 5, shade('#c9b8a0', -0.2)); }
    for (let i = 0; i < 2; i++) { rrect(g, 1260 + i * 210, 120, 195, 220, 6); g.fill(); }
    // counter
    g.fillStyle = shade('#6b4a5a', -0.45); g.fillRect(60, GY - 260, 640, 170);
    g.fillStyle = shade('#c9b8d0', -0.35); g.fillRect(50, GY - 280, 660, 22);
    g.fillStyle = shade('#3a2a38', 0); g.fillRect(260, GY - 290, 130, 14);
    // fridge
    g.fillStyle = shade('#aab4c8', -0.45); rrect(g, 1560, 120, 230, GY - 190, 14); g.fill();
    g.fillStyle = shade('#aab4c8', -0.6); g.fillRect(1560, 340, 230, 6);
    line(g, 1590, 180, 1590, 280, 8, shade('#aab4c8', -0.1));
    if (o.table === false) { godRays(g, 970, 150, { ang: 1.25, spread: 0.9, len: 1100, color: '#ffd8a0', a: 0.06, t: e.t }); dust(g, e.t, { n: 30, seed: 3 }); return; }
    // table
    g.fillStyle = shade('#8a6048', -0.45); rrect(g, 1000, GY - 190, 400, 22, 6); g.fill();
    g.fillRect(1030, GY - 170, 16, 100); g.fillRect(1350, GY - 170, 16, 100);
    // bowls
    g.fillStyle = shade('#d8d0e0', -0.2); g.beginPath(); g.ellipse(1130, GY - 196, 34, 12, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(1270, GY - 196, 34, 12, 0, 0, Math.PI * 2); g.fill();
    godRays(g, 970, 150, { ang: 1.25, spread: 0.9, len: 1100, color: '#ffd8a0', a: 0.06, t: e.t });
    dust(g, e.t, { n: 30, seed: 3 });
  },

  street(g, e, o) {
    const M = e.M;
    const night = o.tod === 'night';
    layer(g, e.cam, 0.15, () => {
      sky(g, M);
      if (night) stars(g, e.t, { n: 90, y0: -300, y1: 420 });
      else if (o.tod !== 'day') glow(g, 1300, GY - 160, 700, M.key, 0.8);
      else glow(g, 1500, 120, 420, '#fff6d0', 0.8);
      if (o.tod === 'day') clouds(g, e.t, { y0: 80, y1: 360, n: 6, a: 0.25, color: '#fff' });
    });
    layer(g, e.cam, 0.3, () => skyline(g, { x0: -1500, x1: W + 1500, base: GY - 40, seed: 5, hmin: 220, hmax: 620, color: shade(M.sky[1], -0.5), lit: M.practical, litP: night ? 0.3 : 0.08 }));
    layer(g, e.cam, 0.6, () => {
      skyline(g, { x0: -1500, x1: W + 1500, base: GY - 100, seed: 12, hmin: 280, hmax: 560, wmin: 220, wmax: 340, color: shade(M.wall, -0.35), lit: M.practical, litP: night ? 0.35 : 0.12 });
    });
    // sidewalk + road
    g.fillStyle = shade(M.floor, 0.1); g.fillRect(-BIG, GY - 100, W + BIG * 2, 120);
    g.fillStyle = shade(M.floor, -0.1); g.fillRect(-BIG, GY + 20, W + BIG * 2, 18);
    vgrad(g, -BIG, GY + 38, W + BIG * 2, H + BIG, [[0, shade(M.road, 0.05)], [1, shade(M.road, -0.4)]]);
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2;
    for (let x = -BIG; x < W + BIG; x += 220) { g.beginPath(); g.moveTo(x, GY - 100 + 0); g.lineTo(x + 30, GY + 20); g.stroke(); }
    g.fillStyle = rgba(S.gold, 0.45);
    for (let x = -BIG; x < W + BIG; x += 260) g.fillRect(x, GY + 190, 140, 10);
    if (o.lamps !== false) [260, 1020, 1780].forEach((x) => lamp(g, M, x, GY - 20, 340, night || o.tod === 'dusk'));
    if (o.tod !== 'day') { /* subtle ground glow */ pool(g, 1020, GY + 10, 380, 60, M.practical, night ? 0.3 : 0.2); }
    if (o.screen) {
      const x = 640, y = 120, w = 640, h = 360;
      g.fillStyle = '#0a0a14'; rrect(g, x - 16, y - 16, w + 32, h + 32, 12); g.fill();
      vgrad(g, x, y, w, h, [[0, '#2a1850'], [1, '#6a3a8a']]);
      glow(g, x + w / 2, y + h / 2, 500, '#a8c8ff', 0.3);
      o.screen(g, x, y, w, h, e);
    }
    if (night) rain(g, e.t, o.rain);
    dust(g, e.t, { n: 20, seed: 5 });
  },

  roof(g, e, o) {
    const M = e.M;
    layer(g, e.cam, 0.12, () => { sky(g, M); glow(g, 1000, GY - 120, 900, M.key, 0.9); if (o.tod === 'night') stars(g, e.t); });
    layer(g, e.cam, 0.25, () => skyline(g, { x0: -1500, x1: W + 1500, base: GY + 60, seed: 3, hmin: 160, hmax: 620, color: shade(M.sky[1], -0.45), lit: M.practical, litP: 0.12 }));
    layer(g, e.cam, 0.5, () => skyline(g, { x0: -1500, x1: W + 1500, base: GY + 180, seed: 9, hmin: 120, hmax: 600, wmin: 160, wmax: 300, color: shade(M.wall, -0.55), lit: M.practical, litP: 0.18 }));
    // roof slab (left of edge)
    const edge = o.edge ?? 1340;
    g.fillStyle = shade(M.floor, 0.05); g.fillRect(-BIG, GY - 60, edge + BIG, H + BIG);
    g.fillStyle = shade(M.floor, 0.3); g.fillRect(-BIG, GY - 62, edge + BIG, 6);
    vgrad(g, -BIG, GY - 56, edge + BIG, 400, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.4)']]);
    // parapet
    g.fillStyle = shade(M.floor, 0.18); g.fillRect(edge - 20, GY - 140, 90, 84);
    g.fillStyle = shade(M.floor, 0.4); g.fillRect(edge - 24, GY - 148, 98, 12);
    // water tank, vents
    if (o.tank !== false) {
      g.fillStyle = shade(M.wall, -0.3); rrect(g, 80, GY - 360, 190, 220, 16); g.fill();
      g.fillRect(100, GY - 140, 12, 80); g.fillRect(238, GY - 140, 12, 80);
      for (let k = 0; k < 4; k++) line(g, 80, GY - 320 + k * 50, 270, GY - 320 + k * 50, 3, 'rgba(0,0,0,0.3)');
      glow(g, 270, GY - 330, 140, M.rim, 0.25);
    }
    if (o.door) {
      g.fillStyle = shade(M.wall, -0.3); g.fillRect(400, GY - 330, 220, 270);
      g.fillStyle = shade('#6a5a7a', -0.4); g.fillRect(430, GY - 300, 130, 240);
      circle(g, 545, GY - 180, 7, M.practical);
      glow(g, 490, GY - 330, 160, M.practical, 0.5);
    }
    line(g, 760, GY - 62, 760, GY - 300, 5, shade(M.dark, 0.1));
    line(g, 730, GY - 260, 790, GY - 260, 4, shade(M.dark, 0.1));
    lensStreak2(g, e, 1000, GY - 120);
    dust(g, e.t, { n: 28, seed: 11, color: M.rim });
  },

  facade(g, e, o) {
    const M = e.M;
    layer(g, e.cam, 0.1, () => { sky(g, M, -9000, GY + 300); });
    layer(g, e.cam, 0.2, () => {
      clouds(g, e.t, { y0: -6000, y1: GY - 200, n: 40, a: 0.16, color: M.rim, speed: 2, seed: 4 });
    });
    layer(g, e.cam, 0.3, () => skyline(g, { x0: -1500, x1: W + 1500, base: GY + 120, seed: 4, hmin: 200, hmax: 800, color: shade(M.sky[1], -0.5), lit: M.practical, litP: 0.15 }));
    // building facade (left)
    const bx = o.bx ?? 740;
    g.fillStyle = shade(M.wall, -0.15); g.fillRect(-BIG, -9000, bx + BIG, 9000 + GY);
    g.fillStyle = shade(M.wall, 0.15); g.fillRect(bx - 8, -9000, 8, 9000 + GY);
    for (let fy = -8800; fy < GY - 100; fy += 150) {
      for (let fx = bx - 150; fx > -1500; fx -= 190) {
        const lit = hash(fx * 0.37 + fy * 0.11) > 0.62;
        g.fillStyle = lit ? M.practical : shade(M.sky[0], -0.4);
        if (lit) g.globalAlpha = 0.85;
        g.fillRect(fx - 130, fy, 120, 84);
        g.globalAlpha = 1;
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(fx - 72, fy, 4, 84);
      }
    }
    // ground
    g.fillStyle = shade(M.floor, 0.1); g.fillRect(-BIG, GY, W + BIG * 2, H + BIG);
    g.fillStyle = shade(M.floor, 0.35); g.fillRect(-BIG, GY - 3, W + BIG * 2, 6);
    pool(g, 1000, GY + 30, 600, 70, M.rim, 0.15);
    if (o.crater) {
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(o.crater, GY + 18, 110, 20, 0, 0, Math.PI * 2); g.fill();
    }
  },

  park(g, e, o) {
    const M = e.M;
    layer(g, e.cam, 0.12, () => { sky(g, M); if (o.tod === 'day') glow(g, 400, 120, 520, '#fff6d0', 0.8); else glow(g, 1500, GY - 140, 800, M.key, 0.7); clouds(g, e.t, { y0: 100, y1: 420, n: 6, a: 0.2, color: M.rim }); });
    layer(g, e.cam, 0.25, () => { g.fillStyle = shade(M.grass, -0.2); g.beginPath(); g.moveTo(-1500, GY); for (let x = -1500; x < W + 1500; x += 100) g.lineTo(x, GY - 140 - 70 * Math.sin(x * 0.0035) - 50 * Math.sin(x * 0.011)); g.lineTo(W + 1500, GY); g.fill(); });
    layer(g, e.cam, 0.5, () => { for (let i = -6; i < 16; i++) tree(g, i * 290 + hash(i) * 120, GY - 30, 260 + hash(i + 3) * 160, shade(M.grass, -0.3 + hash(i) * 0.1)); });
    vgrad(g, -BIG, GY - 60, W + BIG * 2, H + BIG, [[0, shade(M.grass, 0.1)], [1, shade(M.grass, -0.4)]]);
    // path
    g.fillStyle = shade(M.floor, 0.25);
    poly(g, [[-BIG, GY + 40], [W + BIG, GY + 40], [W + BIG, GY + 190], [-BIG, GY + 190]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(-BIG, GY + 40, W + BIG * 2, 6);
    pool(g, 900, GY + 20, 600, 60, M.key, 0.25);
    dust(g, e.t, { n: 30, seed: 7, color: M.rim });
  },

  field(g, e, o) {
    const M = e.M;
    layer(g, e.cam, 0.12, () => { sky(g, M); stars(g, e.t, { n: 50, y1: 260 }); });
    layer(g, e.cam, 0.35, () => {
      // stands
      g.fillStyle = shade(M.wall, -0.4); g.fillRect(-1500, GY - 380, W + 3000, 330);
      const R = rng(41);
      for (let r = 0; r < 6; r++) for (let x = -1500; x < W + 1500; x += 26) { g.fillStyle = rgba(['#d64a33', '#f2c21a', '#8a5ad6', '#3a6ea5', '#e8dfd0'][Math.floor(R() * 5)], 0.5); circle(g, x + (r % 2) * 13, GY - 360 + r * 48, 8, g.fillStyle as string); }
    });
    [200, 1000, 1700].forEach((x) => {
      layer(g, e.cam, 0.5, () => {
        line(g, x, GY - 60, x, GY - 560, 12, shade(M.dark, 0.2));
        g.fillStyle = '#fff6d8'; rrect(g, x - 60, GY - 620, 120, 70, 6); g.fill();
        glow(g, x, GY - 590, 380, '#fff0c0', 0.65);
      });
    });
    vgrad(g, -BIG, GY - 60, W + BIG * 2, H + BIG, [[0, shade(M.grass, 0.15)], [1, shade(M.grass, -0.4)]]);
    for (let i = -10; i < 12; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)'; g.fillRect(i * 200, GY - 60, 200, H + BIG); }
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(-BIG, GY + 70, W + BIG * 2, 5);
    for (let x = -1000; x < W + 1000; x += 400) g.fillRect(x, GY - 60, 5, 400);
    dust(g, e.t, { n: 40, seed: 2, color: '#fff2c0' });
  },

  weight(g, e, o) {
    const M = e.M;
    wallFloor(g, M, GY - 100, shade('#4a3a5a', -0.3), shade('#2a2030', 0));
    // mirror
    g.fillStyle = 'rgba(180,200,255,0.12)'; g.fillRect(200, 130, 700, 400);
    g.strokeStyle = 'rgba(255,255,255,0.15)'; g.lineWidth = 6; g.strokeRect(200, 130, 700, 400);
    line(g, 260, 500, 430, 160, 14, 'rgba(255,255,255,0.05)');
    windowBox(g, 1250, 120, 480, 180, { sky: ['#1a2a58', '#5a4a8a'], frame: '#12101c', cols: 4, rows: 1, skyl: true });
    // racks
    [1100, 1640].forEach((x) => {
      g.fillStyle = shade(M.dark, 0.18); g.fillRect(x - 100, GY - 520, 14, 440); g.fillRect(x + 100, GY - 520, 14, 440);
      g.fillRect(x - 100, GY - 520, 214, 12);
      line(g, x - 100, GY - 300, x + 114, GY - 300, 8, shade(M.dark, 0.35));
    });
    // plate rack
    for (let i = 0; i < 5; i++) { g.fillStyle = shade('#3a3050', i * 0.04); rrect(g, 1380 + i * 24, GY - 330 + i * 8, 14, 170 - i * 14, 3); g.fill(); }
    // light panels
    [400, 1000, 1500].forEach((x) => { g.fillStyle = '#fff1d0'; g.fillRect(x - 100, 20, 200, 10); glow(g, x, 30, 400, M.practical, 0.35); });
    vignetteWall(g, -BIG, -300, W + BIG * 2, 600);
    dust(g, e.t, { n: 26, seed: 8 });
  },

  clinic(g, e, o) {
    const M = e.M;
    wallFloor(g, M, GY - 100, shade('#5a7a90', -0.45), shade('#3a4c60', -0.25));
    g.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = -300; x < W + 300; x += 120) g.fillRect(x, 340, 2, 340);
    g.fillStyle = shade('#6a98b0', -0.35); g.fillRect(-BIG, 360, W + BIG * 2, 14);
    windowBox(g, 1260, 130, 420, 280, { sky: ['#5a88b8', '#d8e8f0'], frame: '#26384a', cols: 3, rows: 1, skyl: true, sun: [1440, 330, '#ffffff', 200] });
    spill(g, M, 1260, 420, 410, 0.12, '#d8ecff');
    // blinds
    for (let k = 0; k < 7; k++) line(g, 1260, 136 + k * 14, 1680, 136 + k * 14, 5, 'rgba(210,225,240,0.35)');
    if (o.lightbox) {
      g.fillStyle = '#10161e'; rrect(g, 540, 140, 380, 250, 8); g.fill();
      g.fillStyle = '#dff1ff'; g.fillRect(556, 156, 348, 218);
      glow(g, 730, 265, 400, '#e0f4ff', 0.4);
      o.lightbox(g, 556, 156, 348, 218, e);
    }
    // cabinet
    g.fillStyle = shade('#5a7a90', -0.5); g.fillRect(100, GY - 330, 300, 230);
    g.fillStyle = shade('#5a7a90', -0.2); g.fillRect(100, GY - 340, 300, 12);
    // ceiling light
    g.fillStyle = '#f2f8ff'; g.fillRect(780, 0, 360, 10); glow(g, 960, 20, 600, '#e8f4ff', 0.35);
    dust(g, e.t, { n: 22, seed: 12, color: '#e8f4ff' });
  },

  pool(g, e, o) {
    const M = e.M;
    wallFloor(g, M, GY - 100, shade('#4a7a98', -0.45), shade('#2a4a60', -0.3));
    g.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = -300; x < W + 300; x += 100) g.fillRect(x, 0, 2, GY - 100);
    windowBox(g, 300, 120, 1300, 150, { sky: ['#5a88b8', '#e0eef4'], frame: '#16283a', cols: 8, rows: 1, skyl: true });
    // water body: side cut
    const surf = GY - 330;
    const wy = surf + Math.sin(e.t * 1.6) * 3;
    g.fillStyle = shade('#3a7aa8', -0.1); g.fillRect(-BIG, GY - 100, W + BIG * 2, 0);
    const gr = g.createLinearGradient(0, surf, 0, GY + 60);
    gr.addColorStop(0, 'rgba(90,190,235,0.75)'); gr.addColorStop(1, 'rgba(20,70,130,0.92)');
    g.fillStyle = gr; g.fillRect(-BIG, wy, W + BIG * 2, GY + 60 - wy);
    o._surf = surf;
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 4;
    g.beginPath(); for (let x = -200; x <= W + 200; x += 20) { const y = wy + Math.sin(x * 0.02 + e.t * 2) * 5; x === -200 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    // pool tiles floor
    g.fillStyle = '#244c68'; g.fillRect(-BIG, GY + 20, W + BIG * 2, H + BIG);
    g.strokeStyle = 'rgba(255,255,255,0.1)'; g.lineWidth = 2;
    for (let x = -BIG; x < W + BIG; x += 80) { g.beginPath(); g.moveTo(x, GY + 20); g.lineTo(x + 20, H + 200); g.stroke(); }
    // caustics
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(190,240,255,0.1)'; g.lineWidth = 5;
    for (let i = 0; i < 14; i++) { const y = surf + 40 + i * 28; g.beginPath(); for (let x = -100; x < W + 100; x += 30) { const yy = y + Math.sin(x * 0.015 + e.t * 1.4 + i) * 12; x === -100 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); }
    g.restore();
  },

  blueprint(g, e, o) {
    g.fillStyle = S.navy; g.fillRect(-BIG, -BIG, W + BIG * 2, H + BIG * 2);
    const gr = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1100);
    gr.addColorStop(0, 'rgba(40,110,200,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)');
    g.fillStyle = gr; g.fillRect(-BIG, -BIG, W + BIG * 2, H + BIG * 2);
    g.strokeStyle = 'rgba(143,208,255,0.1)'; g.lineWidth = 1.5;
    for (let x = -1200; x < W + 1200; x += 60) { g.beginPath(); g.moveTo(x, -1200); g.lineTo(x, H + 1200); g.stroke(); }
    for (let y = -1200; y < H + 1200; y += 60) { g.beginPath(); g.moveTo(-1200, y); g.lineTo(W + 1200, y); g.stroke(); }
    g.strokeStyle = 'rgba(143,208,255,0.2)'; g.lineWidth = 2.5;
    for (let x = -1200; x < W + 1200; x += 300) { g.beginPath(); g.moveTo(x, -1200); g.lineTo(x, H + 1200); g.stroke(); }
    for (let y = -1200; y < H + 1200; y += 300) { g.beginPath(); g.moveTo(-1200, y); g.lineTo(W + 1200, y); g.stroke(); }
  },

  void(g, e, o) {
    vgrad(g, -BIG, -BIG, W + BIG * 2, H + BIG * 2, [[0, '#04050e'], [0.5, '#0a1030'], [1, '#101a3a']]);
    stars(g, e.t, { n: 70, y0: 0, y1: H });
  },

  stage(g, e, o) {
    const M = e.M;
    layer(g, e.cam, 0.15, () => { sky(g, M); glow(g, 960, GY - 100, 1000, M.key, 0.9); });
    layer(g, e.cam, 0.3, () => skyline(g, { x0: -1500, x1: W + 1500, base: GY + 20, seed: 8, hmin: 120, hmax: 520, color: shade(M.sky[1], -0.5), lit: M.practical, litP: 0.12 }));
    vgrad(g, -BIG, GY - 20, W + BIG * 2, H + BIG, [[0, shade(M.floor, 0.1)], [1, shade(M.floor, -0.4)]]);
    pool(g, 960, GY + 30, 900, 90, M.key, 0.3);
    dust(g, e.t, { n: 40, seed: 5, color: M.rim });
  },
};

function lensStreak2(g: G, e: Env, x: number, y: number) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(x - 900, y, x + 900, y);
  gr.addColorStop(0, 'rgba(255,200,140,0)'); gr.addColorStop(0.5, 'rgba(255,200,140,0.2)'); gr.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = gr; g.fillRect(x - 900, y - 2, 1800, 4);
  g.restore();
}
function rain(g: G, t: number, o: any) {
  g.save();
  g.strokeStyle = 'rgba(190,210,255,0.22)'; g.lineWidth = 1.6;
  g.beginPath();
  for (let i = 0; i < (o?.n ?? 110); i++) {
    const sp = 900 + hash(i + 3) * 600;
    const y = ((hash(i) * (H + 200) + t * sp) % (H + 200)) - 100;
    const x = ((hash(i + 9) * (W + 400) - y * 0.2) % (W + 400)) - 100;
    g.moveTo(x, y); g.lineTo(x - 9, y - 38);
  }
  g.stroke(); g.restore();
}
void hex; void mix; void FONT;
