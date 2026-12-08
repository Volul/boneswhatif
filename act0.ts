import { ShotSpec, mv } from '../engine/director';
import { YOU, MINA, PO, GY, W, H, S, prog, ease, clamp, G, Env } from './common';
import { phone } from '../engine/props';
import { dust, shockRing, dustBurst, speedLines, godRays, lensStreak } from '../engine/fx';
import { badge, titleCard } from '../engine/ui';
import { line, rgba, hash } from '../engine/core';
import { POSES } from '../engine/figure';

export const cracks = (g: G, x: number, y: number, p: number) => {
  if (p <= 0) return;
  for (let i = 0; i < 11; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    let px = x, py = y + 10;
    const len = (160 + hash(i) * 300) * ease.out(clamp(p));
    g.strokeStyle = 'rgba(8,6,14,0.9)'; g.lineWidth = 4 - (i % 3); g.lineJoin = 'round';
    g.beginPath(); g.moveTo(px, py);
    for (let k = 1; k <= 6; k++) {
      px = x + Math.cos(a) * len * (k / 6) * 1.9 + (hash(i * 7 + k) - 0.5) * 30;
      py = y + 10 - Math.sin(a) * len * (k / 6) * -0.16 + (hash(i * 3 + k) - 0.5) * 6;
      g.lineTo(px, py);
    }
    g.stroke();
  }
};

export const act0: [string, ShotSpec][] = [
  ['h1_roofWide', {
    d: 7, set: 'roof', mood: 'dusk', bars: 'scope', in: 'fade',
    setO: { tod: 'dusk' }, cam: { z: [1, 1.16], x: [-80, 120], y: [0, -30] },
    chars: [YOU(1372, GY - 148, [[0, 'stand'], [3.5, PO('stand', { lean: 10, head: 14 })]], [[0, 'neutral'], [4, 'nervous']])],
    fg: (g, e) => { lensStreak(g, 1000, GY - 120, 800, 0.25); },
    sfx: [[0, 'wind']],
  }],
  ['h2_faceDoubt', {
    d: 5, set: 'roof', mood: 'dusk', bars: 'scope', setO: { tod: 'dusk' }, blurBg: 14, veil: 0.2,
    cam: { z: [1, 1.04] },
    chars: [YOU(900, 640, 'stand', [[0, 'worried'], [2.4, 'determined']], { big: { r: 330, tilt: mv(-0.04, 0.03, 0, 5) }, rim: true })],
    rim: [1, -0.4],
  }],
  ['h3_minaBelow', {
    d: 5, set: 'street', mood: 'dusk', setO: { tod: 'dusk' }, bars: 'scope',
    cam: { z: [1.05, 1.0], x: [30, -30] },
    chars: [MINA(960, GY, [[0, 'film'], [3, PO('film', { head: -24, lean: -4 })]], [[0, 'awe'], [3.3, 'surprised']], {
      s: 1.25, f: 1,
      draw: (g, J) => phone(g, J.nH[0] + 10, J.nH[1] - 26, 1.1, 0.25),
    })],
    blurFg: (g, e) => { line(g, 160, -100, 160, 1300, 90, 'rgba(10,8,20,0.9)'); },
    sfx: [[0.2, 'wind']],
  }],
  ['h4_freeze', {
    d: 6, set: 'facade', mood: 'dusk', bars: 'scope', in: 'flash', freeze: true, rim: [-1, -0.2],
    setO: {},
    cam: { y: [-1745, -1715], z: [1.0, 1.1], x: [0, 30], r: [0, 0.03] },
    chars: [YOU(1180, mv(GY - 1850, GY - 1830, 0, 6, ease.lin), 'star', 'scared', { s: 1.4, rot: mv(-0.3 * 57, 30, 0, 6, ease.lin), f: 1, rim: true })],
    ui: (g, e) => { badge(g, '10×', prog(e.t, 0.5, 1.1), { sub: 'BONES' }); },
    sfx: [[0, 'freeze']],
  }],
  ['h5_impact', {
    d: 5, set: 'facade', mood: 'dusk', bars: 'scope', in: 'cut',
    cam: { z: [1.0, 1.1], y: [0, 10], shake: [26, 0.62, 1.5] },
    chars: [YOU(1000, mv(GY - 900, GY, 0, 0.62, ease.in), [[0, 'fall'], [0.58, 'land'], [1.5, 'crouch']], [[0, 'scared'], [0.6, 'pain'], [2.5, 'surprised']], { s: 1.3, rim: true })],
    fg: (g, e) => {
      cracks(g, 1000, GY, prog(e.t, 0.62, 1.3));
      dustBurst(g, 1000, GY, prog(e.t, 0.62, 2.8), '#cdbde0', 16, 80);
      shockRing(g, 1000, GY + 10, prog(e.t, 0.62, 1.6), 360, '#ffe2b0', 0.18);
    },
    ui: (g, e) => { if (e.t > 0.6 && e.t < 0.72) { g.fillStyle = `rgba(255,255,255,${0.6 * (1 - prog(e.t, 0.6, 0.72))})`; g.fillRect(0, 0, W, H); } },
    sfx: [[0.6, 'impact'], [0.62, 'crack']],
  }],
  ['h6_standUp', {
    d: 5, set: 'street', mood: 'dusk', setO: { tod: 'dusk' }, bars: 'scope',
    cam: { z: [1.0, 1.08], x: [40, -10] },
    chars: [
      YOU(1130, GY, [[0, 'crouch'], [1.3, 'stand'], [2.8, 'shrug']], [[0, 'pain'], [1.6, 'surprised'], [3, 'confused']], { s: 1.15, f: -1, rim: true }),
      MINA(650, GY, [[0, 'film'], [1.4, 'cheer']], [[0, 'shocked'], [2, 'joy']], { s: 1.15, draw: (g, J) => phone(g, J.nH[0] + 8, J.nH[1] - 26, 1.0, 0.2) }),
    ],
    fg: (g, e) => { dustBurst(g, 1130, GY, prog(e.t, 0, 3), '#cdbde0', 10, 70); },
  }],
  ['h7_title', {
    d: 8, set: 'roof', mood: 'dusk', setO: { tod: 'dusk', tank: false }, bars: 'scope', in: 'fade',
    cam: { z: [1.0, 1.1], y: [20, -20] }, veil: 0.2,
    chars: [YOU(1372, GY - 148, 'stand', 'determined', { s: 0.9 })],
    ui: (g, e) => titleCard(g, e.t, { out: e.d - 0.5 }),
    sfx: [[0.6, 'riser'], [1.4, 'stinger']],
  }],
];
void POSES; void S; void H; void rgba; void dust; void speedLines; void godRays;
