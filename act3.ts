import { ShotSpec, mv } from '../engine/director';
import { YOU, MINA, DR, COACH, PO, chapter, GY, W, H, S, prog, ease, clamp, G, Env, text, FONT } from './common';
import { shockRing, dustBurst, sparks, bubbles, speedLines } from '../engine/fx';
import { badge, callout, chain, readout, skullBrain, bigLine } from '../engine/ui';
import { barbell, bike, pole, hospBed } from '../engine/props';
import { xrayPanel, solve, POSES } from '../engine/figure';
import { line, circle, shade, rgba, hash, poly, rrect } from '../engine/core';

const GREEN = '#7fe8b0', RED = '#ff6a5a';
const flashUi = (g: G, t: number, a: number, b: number, c = 'rgba(255,255,255,0.6)') => {
  if (t > a && t < b) { g.fillStyle = c.replace('0.6', String(0.6 * (1 - prog(t, a, b)))); g.fillRect(0, 0, W, H); }
};
const jp = (name: string, x: number, y: number, s: number) => { const J = solve(POSES[name]); return (k: string) => [x + (J as any)[k][0] * s, y + (J as any)[k][1] * s]; };

export const act3: [string, ShotSpec][] = [
  ['d0_chapter', chapter('ONE STRONG LINK', 'IS NOT A STRONG CHAIN', 4.5)],
  ['d1_weightWide', {
    d: 6, set: 'weight', mood: 'interiorWarm', bars: 'wide', in: 'dip', rim: [-1, -0.3],
    cam: { z: [1.0, 1.1], x: [-80, 60] },
    chars: [
      COACH(540, GY, [[0, 'stand'], [3, 'point']], [[0, 'smile'], [3, 'smirk']], { f: 1 }),
      YOU(mv(1900, 1180, 0, 3.0, ease.lin), GY, [[0, 'walk'], [3.0, 'hips']], [[0, 'smile'], [3.2, 'determined']], { f: -1, rim: true }),
    ],
  }],
  ['d2_lift', {
    d: 9.5, set: 'weight', mood: 'interiorWarm', bars: 'wide', rim: [-1, -0.3],
    cam: { z: [1.0, 1.14], x: [60, -80], y: [0, -30], shake: [14, 6.2, 6.8] },
    chars: [
      COACH(1650, GY, [[0, 'stand'], [5.0, 'arms'], [6.4, 'cheer'], [7.2, 'hips']], [[0, 'smile'], [5.0, 'worried'], [6.3, 'shocked']], { f: -1 }),
      YOU(1000, GY, [[0, 'stand'], [0.9, 'deadlift'], [2.8, 'deadlift'], [4.0, PO('holdBar', { lean: 6 })], [5.6, 'strain'], [7.0, PO('strain', { lean: 24, head: 14 })]],
        [[0, 'neutral'], [0.9, 'determined'], [4.2, 'determined'], [5.6, 'pain']], {
          rim: true, f: 1,
          draw: (g, J, e) => { const bend = prog(e.t, 4.0, 6.2) * 30 + Math.sin(e.t * 40) * prog(e.t, 5.5, 6.5) * 4; barbell(g, J.nH[0] + 6, J.nH[1], { plates: 4, w: 520, bend }); },
        }),
    ],
    ui: (g, e) => {
      readout(g, 'BAR', '250 kg', 150, 920, prog(e.t, 1.2, 2.0), { color: S.gold, w: 330 });
      flashUi(g, e.t, 6.2, 6.5);
    },
    sfx: [[6.2, 'snap']],
  }],
  ['d3_chain', {
    d: 15, set: 'blueprint', mood: 'void', bars: 'none',
    cam: { z: [1.0, 1.03] },
    ui: (g, e) => {
      bigLine(g, 'A CHAIN BREAKS AT ITS WEAKEST LINK', prog(e.t, 0, 1), { y: 130, size: 52 });
      chain(g, W / 2, 520, [
        { label: 'BONE  10×', w: 40, color: S.gold, h: 70 },
        { label: 'MUSCLE  1×', w: 16, color: '#ff8a7a' },
        { label: 'TENDON  1×', w: 12, color: '#ffb46a' },
        { label: 'LIGAMENT  1×', w: 12, color: '#ffd36a' },
        { label: 'SKIN  1×', w: 10, color: '#e8c0a0' },
      ], prog(e.t, 1.0, 6.0), { snapAt: 2, snapP: prog(e.t, 11.2, 12.2), strain: prog(e.t, 8.0, 11.2) * (e.t < 11.2 ? 1 : 0), t: e.t });
      if (e.t > 11.2 && e.t < 11.6) { g.fillStyle = `rgba(255,255,255,${0.5 * (1 - prog(e.t, 11.2, 11.6))})`; g.fillRect(0, 0, W, H); }
      if (e.t > 11.3) sparks(g, W / 2, 520, prog(e.t, 11.3, 12.3), '#ffb46a', 14, 200);
    },
    sfx: [[1.0, 'blip'], [3, 'blip'], [5, 'blip'], [8, 'riser'], [11.2, 'snap']],
  }],
  ['d4_xrayShoulder', {
    d: 7.5, set: 'void', mood: 'void', bars: 'scope', in: 'flash', rim: [-1, -0.2],
    cam: { z: [1.0, 1.06] },
    bg: (g) => xrayPanel(g, 160, 110, 1600, 860),
    chars: [YOU(860, 900, 'strain', 'blank', { s: 2.3, skel: { thick: 1.8, hl: '#ffd54a', highlight: ['humerus', 'femur', 'tibia'], glow: '#7fd8ff' } })],
    ui: (g, e) => {
      const p = jp('strain', 860, 900, 2.3)('sh');
      callout(g, p[0] + 20, p[1], 1250, 330, 'TENDON: TORN', prog(e.t, 1.0, 1.8), { color: RED, sub: 'where muscle meets bone' });
      callout(g, 860, 760, 1250, 650, 'BONES: UNBROKEN', prog(e.t, 2.2, 3.0), { color: GREEN, sub: '10× holds' });
      if (e.t > 1.2) { const k = prog(e.t, 1.2, 2.2); circle(g, p[0], p[1], 20 + 60 * k, undefined, rgba(RED, 1 - k), 6); }
    },
    sfx: [[1.0, 'snap']],
  }],
  ['d5_drop', {
    d: 6, set: 'weight', mood: 'interiorWarm', bars: 'wide', rim: [-1, -0.3],
    cam: { z: [1.0, 1.1], x: [30, -50], shake: [18, 0.2, 1.2] },
    bg: (g, e) => { barbell(g, 1000, GY - 40, { plates: 4, w: 520 }); },
    chars: [
      YOU(1130, GY, [[0, 'clutchArm'], [3, PO('clutchArm', { lean: 20 })]], [[0, 'pain'], [4, 'sad']], { rim: true, f: -1 }),
      COACH(mv(1900, 1420, 0.4, 2.0, ease.lin), GY, [[0, 'run'], [2.0, 'hips'], [3, 'pointDown']], [[0, 'shocked'], [2, 'worried']], { f: -1 }),
    ],
    fg: (g, e) => { dustBurst(g, 1000, GY, prog(e.t, 0, 1.6), '#d8c8e0', 10, 50); },
    sfx: [[0.1, 'clang']],
  }],
  ['d6_bikeRide', {
    d: 5.5, set: 'street', mood: 'golden', setO: { tod: 'dusk' }, bars: 'wide', rim: [1, -0.3],
    cam: { z: [1.0, 1.06], x: [0, 300] },
    bg: (g, e) => pole(g, 1480, GY - 20, 320),
    chars: [YOU(mv(150, 1250, 0, 5.4, ease.lin), GY, 'ride', [[0, 'happy'], [3, 'joy'], [4.5, 'surprised']], { rim: true, f: 1, draw: (g) => bike(g, 0, 0, '#c9c2d6') })],
    fg: (g, e) => speedLines(g, e.t, { dir: 'left', n: 14, a: 0.12 }),
    sfx: [[0, 'bike']],
  }],
  ['d7_crash', {
    d: 5, set: 'street', mood: 'golden', setO: { tod: 'dusk' }, bars: 'wide', in: 'whip', rim: [1, -0.3],
    cam: { z: [1.0, 1.1], x: [250, 330], shake: [34, 0.3, 1.2] },
    bg: (g, e) => {
      pole(g, 1480, GY - 20, 320);
      const p = ease.out(prog(e.t, 0.3, 0.6));
      bike(g, 1420 - p * 24 - prog(e.t, 0.4, 1.5) * 50, GY, '#c9c2d6', -0.35 * p - prog(e.t, 0.4, 2.2) * 0.3);
    },
    chars: [YOU((t) => (t < 0.3 ? 1330 + t * 0 : 1330 + 380 * ease.out(prog(t, 0.3, 1.8))), (t) => (t < 0.3 ? GY : GY - Math.sin(prog(t, 0.3, 1.7) * Math.PI) * 200 + (t > 1.7 ? 12 : 0)),
      [[0, 'ride'], [0.3, 'fall'], [1.6, 'land'], [1.8, 'lying'], [4, 'lying']], [[0, 'surprised'], [0.3, 'scared'], [1.8, 'dizzy']], {
        rot: (t) => (t < 0.3 ? 0 : t < 1.7 ? -30 * prog(t, 0.3, 1.7) : 0) + (t > 1.7 ? 180 : 0), rim: true, f: 1 })],
    fg: (g, e) => { sparks(g, 1480, GY - 100, prog(e.t, 0.3, 0.8), '#ffe08a', 14, 200); dustBurst(g, 1700, GY, prog(e.t, 1.7, 3.2), '#d8c8b0', 10, 50); },
    sfx: [[0.3, 'impact'], [1.8, 'thud']],
  }],
  ['d8_skullBrain', {
    d: 12, set: 'void', mood: 'void', bars: 'scope', in: 'flash', freeze: true,
    cam: { z: [1.0, 1.04] },
    bg: (g) => xrayPanel(g, 160, 110, 1600, 860),
    ui: (g, e) => {
      const hitT = Math.max(0, (e.t - 2.2) * 0.45);
      skullBrain(g, 820, 560, 270, hitT, e.t > 2.2 ? 1 : 0);
      if (e.t > 2.2 && e.t < 2.5) { g.fillStyle = `rgba(255,255,255,${0.4 * (1 - prog(e.t, 2.2, 2.5))})`; g.fillRect(0, 0, W, H); }
      callout(g, 1050, 380, 1250, 250, 'SKULL: UNBROKEN', prog(e.t, 1.0, 1.8), { color: GREEN });
      callout(g, 900, 560, 1250, 620, 'BRAIN: STILL 1×', prog(e.t, 4.0, 4.8), { color: RED, sub: 'sloshes inside, hits the bone' });
      badge(g, 'CONCUSSION', prog(e.t, 7.0, 7.8), { x: 1480, y: 860, size: 36, color: RED });
    },
    sfx: [[2.2, 'impact'], [2.4, 'thump']],
  }],
  ['d9_clinicCT', {
    d: 9, set: 'clinic', mood: 'clinic', setO: { lightbox: (g: G, x: number, y: number, w: number, h: number, e: Env) => { skullBrain(g, x + w / 2, y + h / 2 + 6, 80, 0, 0); } }, bars: 'wide', in: 'cut', rim: [-1, -0.3],
    cam: { z: [1.0, 1.1], x: [-40, 40] },
    bg: (g, e) => hospBed(g, e.M, 1180, GY - 6),
    chars: [
      DR(960, GY, [[0, 'stand'], [1.5, 'point'], [5, 'talk']], [[0, 'thinking'], [1.5, 'worried']], { f: -1 }),
      YOU(1420, GY - 136, [[0, 'sit'], [1.2, PO('sit', { na: [140, 150], head: 6 })]], [[0, 'pain'], [4, 'sad']], { f: -1, rim: true }),
    ],
  }],
  ['d10_pool', {
    d: 10, set: 'pool', mood: 'clinic', bars: 'wide', in: 'dip', rim: [-1, -0.3],
    cam: { z: [1.0, 1.1], x: [-80, 60] },
    chars: [
      MINA(1180, GY - 330 + 108, 'float', 'happy', { f: 1, rim: false }),
      COACH(1560, GY - 330 + 108, 'float', 'smile', { f: 1, rim: false }),
      YOU(700, (t) => (t < 1.2 ? GY - 330 - 130 : GY - 330 - 130 + (330 + 130) * ease.in(prog(t, 1.2, 4.2))),
        [[0, 'stand'], [1.2, 'jump'], [2.2, 'fall'], [4.2, 'land'], [5.0, 'stand'], [5.8, 'wave']], [[0, 'smile'], [1.2, 'scared'], [4.2, 'surprised'], [5.4, 'nervous'], [7, 'smile']], { f: 1, rim: false,
          up: (t) => (t > 1.2 && t < 2.0 ? 30 : 0) }),
    ],
    fg: (g, e) => {
      const surf = GY - 330;
      const gr = g.createLinearGradient(0, surf, 0, GY + 60);
      gr.addColorStop(0, 'rgba(110,200,240,0.18)'); gr.addColorStop(1, 'rgba(20,70,130,0.32)');
      g.fillStyle = gr; g.fillRect(-3000, surf, W + 6000, GY + 60 - surf);
      if (e.t > 2.0) bubbles(g, e.t, 700, GY - 200, { n: 14, rise: 330 });
      if (e.t > 2.0 && e.t < 3) shockRing(g, 700, surf + 4, prog(e.t, 1.9, 3), 220, '#d8f2ff', 0.18);
    },
    sfx: [[2.0, 'splash']],
  }],
  ['d11_surgery', {
    d: 8.5, set: 'clinic', mood: 'clinic', bars: 'wide', in: 'dip', rim: [-1, -0.3],
    cam: { z: [1.0, 1.14], x: [-30, 30], y: [0, -20], shake: [10, 3.4, 4.2] },
    bg: (g, e) => hospBed(g, e.M, 880, GY - 6),
    chars: [
      YOU(1020, GY - 150, 'lying', [[0, 'worried'], [3.4, 'scared']], { f: 1, rim: true }),
      DR(1330, GY, [[0, 'stand'], [1.2, PO('point', { lean: 18, na: [100, 30] })], [4.2, 'shrug']], [[0, 'determined'], [3.4, 'shocked'], [5.0, 'worried']], { f: -1,
        draw: (g, J, e) => {
          const x = J.nH[0], y = J.nH[1];
          g.save(); g.translate(x, y); g.fillStyle = '#9aa8b8'; rrect(g, -20, -16, 60, 28, 8); g.fill();
          const broken = e.t > 3.4;
          const vib = e.t > 1.6 ? Math.sin(e.t * 90) * 2 : 0;
          g.fillStyle = '#e8eef6'; g.fillRect(-90 * (broken ? 0.5 : 1), -6 + vib, 90 * (broken ? 0.5 : 1), 10);
          g.restore();
        } }),
    ],
    fg: (g, e) => {
      if (e.t > 1.8 && e.t < 3.4) sparks(g, 1100, GY - 190, ((e.t * 3) % 1) * 0.9 + 0.05, '#ffe9a8', 8, 90);
      if (e.t > 3.4) { const p = prog(e.t, 3.4, 4.6); g.save(); g.translate(1100 - 60 * p, GY - 190 - Math.sin(p * Math.PI) * 120 + 160 * p * p); g.rotate(p * 9); g.fillStyle = '#e8eef6'; g.fillRect(-25, -4, 50, 8); g.restore(); }
    },
    sfx: [[1.8, 'saw'], [3.4, 'snap']],
  }],
  ['d12_kneeXray', {
    d: 8, set: 'void', mood: 'void', bars: 'scope', in: 'flash', rim: [-1, -0.2],
    cam: { z: [1.0, 1.06] },
    bg: (g) => xrayPanel(g, 160, 110, 1600, 860),
    chars: [YOU(780, 930, 'land', 'blank', { s: 2.5, skel: { thick: 1.8, hl: '#ffd54a', highlight: ['femur', 'tibia'], glow: '#7fd8ff' } })],
    ui: (g, e) => {
      const p = jp('land', 780, 930, 2.5)('nKn');
      callout(g, p[0], p[1], 1200, 380, 'LIGAMENT: SPRAINED', prog(e.t, 1.0, 1.8), { color: RED, sub: 'soft tissue, still 1×' });
      callout(g, 780, 800, 1200, 640, 'BONES: UNBROKEN', prog(e.t, 2.2, 3.0), { color: GREEN });
      if (e.t > 1.0) { const k = prog(e.t, 1.0, 2.0); circle(g, p[0], p[1], 20 + 70 * k, undefined, rgba(RED, 1 - k), 6); }
    },
    sfx: [[1.0, 'snap']],
  }],
];
void MINA; void shade; void hash; void poly; void line; void clamp; void text; void FONT; void readout;
