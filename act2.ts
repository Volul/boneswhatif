import { ShotSpec, mv } from '../engine/director';
import { YOU, MINA, BRICK, PO, chapter, GY, W, H, S, prog, ease, clamp, G, Env, text, FONT } from './common';
import { shockRing, dustBurst, sparks, dust } from '../engine/fx';
import { badge, dimension, readout, dataCard, callout } from '../engine/ui';
import { phone, wallBlock, skateboard, bench } from '../engine/props';
import { line, shade, rgba, hash, circle, poly } from '../engine/core';

const mPhone = (g: G, J: any) => phone(g, J.nH[0] + 10, J.nH[1] - 26, 1.0, 0.2);
const GREEN = '#7fe8b0';

const jumpShot = (h: number, label: string, d: number, t0: number): ShotSpec => {
  const t1 = t0 + 0.55 + h / 900;
  return {
    d, set: 'park', mood: 'golden', setO: { tod: 'dusk' }, bars: 'wide', rim: [1, -0.3],
    cam: { z: [1.0, 1.08], x: [50, -40], y: [0, h > 300 ? -60 : 0], shake: [h * 0.06, t1, t1 + 0.9] },
    bg: (g, e) => wallBlock(g, e.M, 1150, GY, 300, h),
    chars: [
      MINA(520, GY, [[0, 'film'], [t1 + 0.6, 'cheer']], [[0, 'smile'], [t0, 'awe'], [t1 + 0.4, 'joy']], { draw: mPhone, f: 1 }),
      YOU(mv(1300, 1010, t0, t1, ease.lin), (t) => GY - h * (1 - ease.in(prog(t, t0, t1))), [[0, 'stand'], [t0 - 0.5, 'crouch'], [t0, 'jump'], [t1 - 0.12, 'fall'], [t1, 'land'], [t1 + 1.0, 'stand'], [t1 + 1.8, 'thumbs']],
        [[0, 'nervous'], [t0 - 0.4, 'determined'], [t0, 'scared'], [t1, 'surprised'], [t1 + 1.2, 'happy']], {
          up: (t) => (t > t0 && t < t1 ? Math.sin(prog(t, t0, t1) * Math.PI) * (30 + h * 0.12) : 0), rim: true, f: -1 }),
    ],
    fg: (g, e) => {
      dimension(g, 1500, GY - h, 1500, GY, label, prog(e.t, 0.6, 1.6), S.gold);
      dustBurst(g, 1010, GY, prog(e.t, t1, t1 + 1.8), '#e0c8b0', 12, 50);
      if (h > 200) shockRing(g, 1010, GY + 8, prog(e.t, t1, t1 + 1.0), 300, '#ffe2b0', 0.16);
    },
    ui: (g, e) => {
      readout(g, 'FRACTURES', '0', 1540, 900, prog(e.t, t1 + 0.4, t1 + 1.1), { color: GREEN, w: 330 });
    },
    sfx: [[t1, h > 200 ? 'impact' : 'thud'], [t1 + 0.7, 'cheer']],
  };
};

const stars5 = (g: G, J: any, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * 3 + (i * Math.PI) / 2;
    const x = J.head[0] + Math.cos(a) * 44, y = J.head[1] - 46 + Math.sin(a) * 10;
    g.fillStyle = '#ffd54a'; circle(g, x, y, 6, '#ffd54a');
  }
};

export const act2: [string, ShotSpec][] = [
  ['c0_chapter', chapter('THE TESTS', 'MINA IS FILMING', 3.5)],
  ['c1_parkWide', {
    d: 7, set: 'park', mood: 'golden', setO: { tod: 'dusk' }, bars: 'wide', in: 'dip', rim: [1, -0.3],
    cam: { z: [1.0, 1.1], x: [-60, 60] },
    bg: (g, e) => { wallBlock(g, e.M, 1150, GY, 300, 130); bench(g, e.M, 300, GY - 10); },
    chars: [
      MINA(mv(2000, 760, 0, 3.4, ease.lin), GY, [[0, 'walk'], [3.4, 'film']], [[0, 'smile']], { f: -1, draw: mPhone }),
      YOU(1300, GY - 130, [[0, 'stand'], [3.6, 'hips'], [5, 'point']], [[0, 'smile'], [3.6, 'smirk']], { rim: true, f: -1 }),
    ],
  }],
  ['c2_jump1', jumpShot(130, '1 m', 6.5, 1.8)],
  ['c3_jump2', jumpShot(250, '2 m', 7, 1.8)],
  ['c4_jump3', jumpShot(460, '3.5 m', 8.5, 2.6)],
  ['c5_minaFace', {
    d: 4, set: 'park', mood: 'golden', setO: { tod: 'dusk' }, bars: 'wide', blurBg: 16, veil: 0.1, rim: [1, -0.4],
    cam: { z: [1.0, 1.06] },
    chars: [MINA(1000, 640, 'stand', [[0, 'shocked'], [1.6, 'joy']], { big: { r: 320, tilt: mv(-0.05, 0.05, 0, 4) }, f: -1 })],
    sfx: [[0.2, 'cheer']],
  }],
  ['c6_skate', {
    d: 9, set: 'street', mood: 'golden', setO: { tod: 'dusk', lamps: true }, bars: 'wide', rim: [1, -0.3],
    cam: { z: [1.0, 1.1], x: [-150, 250] },
    fg: (g, e) => {
      const bx = e.t < 3 ? 0 : 800 + 400 * ease.out(prog(e.t, 3, 5.5));
      const by = e.t < 3 ? 0 : -Math.sin(prog(e.t, 3, 4.2) * Math.PI) * 120;
      if (e.t >= 3) skateboard(g, bx + 200, GY + by, (e.t - 3) * 8);
      // scrape trail
      if (e.t > 3.9) {
        const x1 = 800, x2 = 800 + (1130 - 800) * ease.out(prog(e.t, 3.9, 6.2));
        g.strokeStyle = '#d6453a'; g.lineWidth = 6; g.lineCap = 'round';
        for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x1 + 30, GY + 6 + k * 5); g.lineTo(x2 - 40, GY + 6 + k * 5); g.stroke(); }
        dustBurst(g, x2, GY + 8, prog(e.t, 3.9, 6.5), '#d8c8b0', 10, 40);
      }
    },
    chars: [
      YOU((t) => (t < 3 ? 300 + (500 * t) / 3 : t < 3.9 ? 800 + (t - 3) * 150 : 935 + 195 * ease.out(prog(t, 3.9, 6.2))), (t) => (t < 3 ? GY : t < 3.9 ? GY - Math.sin(prog(t, 3, 3.9) * Math.PI) * 90 : GY + 14),
        [[0, 'skate'], [3.0, 'airTuck'], [3.9, 'lying'], [7, 'lying']], [[0, 'happy'], [3.0, 'scared'], [3.9, 'pain']], {
          rot: (t) => (t < 3 ? 0 : t < 3.9 ? 540 * ease.inOut(prog(t, 3, 3.9)) : 540), rim: true,
          draw: (g, J) => { skateboard(g, 0, 18); } }),
    ],
    ui: (g, e) => { if (e.t > 3.95 && e.t < 5) text(g, 'OUCH!', W * 0.6, 280, 120, S.accent, { align: 'c', alpha: 1 - prog(e.t, 4.5, 5), shadow: '#ff3a2a' }); },
    sfx: [[3.0, 'whoosh'], [3.9, 'thud'], [4.0, 'scrape']],
  }],
  ['c7_skinStill', {
    d: 6.5, set: 'street', mood: 'golden', setO: { tod: 'dusk' }, bars: 'wide', rim: [1, -0.3],
    cam: { z: [1.05, 1.15], x: [0, 60] },
    chars: [
      YOU(1000, GY, 'sitFloor', [[0, 'pain'], [3.5, 'smile']], { rim: true, f: 1 }),
      MINA(1280, GY, [[0, 'crouch'], [3, PO('crouch', { na: [60, 30] })]], [[0, 'worried'], [3.5, 'smile']], { f: -1 }),
    ],
    ui: (g, e) => {
      readout(g, 'SKIN', 'STILL 1×', 190, 330, prog(e.t, 0.8, 1.6), { color: '#ff7a6a', w: 420 });
      readout(g, 'BONES', '10×', 190, 450, prog(e.t, 2.4, 3.2), { color: S.gold, w: 420 });
    },
  }],
  ['c8_tackle', {
    d: 9, set: 'field', mood: 'dusk', bars: 'wide', rim: [-1, -0.3],
    cam: { z: [1.0, 1.1], x: [-120, 80], shake: [30, 3.2, 3.9] },
    chars: [
      YOU((t) => (t < 3.2 ? 1120 : 1120 + 18 * ease.out(prog(t, 3.2, 3.8)) - 22 * prog(t, 3.8, 8)), GY, [[0, 'stand'], [2.2, 'arms'], [3.2, PO('stand', { lean: -8, na: [60, 40], fa: [60, 40] })], [4.6, 'shrug']], [[0, 'neutral'], [2.4, 'determined'], [3.3, 'surprised'], [4.8, 'nervous']], { rim: true, f: -1 }),
      BRICK((t) => (t < 3.1 ? 200 + (870 * prog(t, 0.2, 3.1)) : 1070 - 330 * ease.out(prog(t, 3.1, 4.6))), GY, [[0, 'stand'], [0.5, 'run'], [2.8, 'tackle'], [3.15, 'pushed']], [[0, 'angry'], [3.1, 'shocked'], [4.2, 'dizzy']], {
        rot: mv(0, -100, 3.15, 4.2), up: (t) => -62 * ease.out(prog(t, 3.5, 4.3)), f: 1 }),
    ],
    fg: (g, e) => {
      sparks(g, 1060, GY - 120, prog(e.t, 3.1, 3.7), '#fff2c0', 18, 240);
      shockRing(g, 1060, GY - 100, prog(e.t, 3.1, 3.9), 280, '#ffffff', 0.9);
      dustBurst(g, 1060, GY, prog(e.t, 3.1, 5), '#e8d8c0', 10, 60);
    },
    ui: (g, e) => { if (e.t > 3.1 && e.t < 3.2) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, 0, W, H); } },
    sfx: [[0.5, 'run'], [3.1, 'impact'], [3.15, 'hit']],
  }],
  ['c9_brickDazed', {
    d: 5.5, set: 'field', mood: 'dusk', bars: 'wide', rim: [-1, -0.3],
    cam: { z: [1.0, 1.12], x: [0, 60] },
    chars: [
      BRICK(900, GY, 'sitFloor', 'dizzy', { f: 1, draw: (g, J, e) => stars5(g, J, e.t) }),
      YOU(1250, GY, [[0, 'worried'], [0, PO('stand', { na: [70, 10], lean: 10 })]], [[0, 'worried'], [3, 'nervous']], { rim: true, f: -1 }),
    ],
    fg: (g, e) => {},
  }],
  ['c10_brickChop', {
    d: 9, set: 'park', mood: 'golden', setO: { tod: 'dusk' }, bars: 'wide', rim: [1, -0.3],
    cam: { z: [1.0, 1.12], x: [-60, 60], shake: [20, 3.0, 3.7] },
    bg: (g, e) => {
      const p = prog(e.t, 3.0, 5.0);
      wallBlock(g, e.M, 1010, GY, 240, 110);
      for (let i = 0; i < 6; i++) {
        const k = ease.out(p) * (p > 0 ? 1 : 0);
        const dx = (hash(i + 2) - 0.5) * 520 * k, dy = -(hash(i + 7) * 260) * k + 700 * p * p * (hash(i + 3) + 0.4);
        g.save(); g.translate(1130 + dx, GY - 110 - 22 - i * 26 + dy); g.rotate((hash(i) - 0.5) * 6 * p);
        g.fillStyle = shade('#b8583c', (i % 2) * 0.08 - 0.15); g.fillRect(-70, -12, 140 * (p > 0 ? 0.55 : 1), 24); g.restore();
      }
    },
    chars: [
      YOU(780, GY, [[0, 'stand'], [1.8, PO('stand', { na: [168, 8], fa: [-20, 100], lean: -6 })], [2.9, 'chop'], [3.2, PO('chop', { na: [60, 4], lean: 24 })], [5.4, 'thumbs']], [[0, 'determined'], [3.1, 'determined'], [5.4, 'smirk']], { rim: true, f: 1 }),
      MINA(520, GY, [[0, 'film'], [3.5, 'cheer']], [[0, 'awe'], [3.2, 'shocked'], [5.0, 'joy']], { draw: mPhone, f: 1 }),
    ],
    fg: (g, e) => {
      sparks(g, 1110, GY - 150, prog(e.t, 3.0, 3.6), '#ffd8a0', 14, 200);
      dustBurst(g, 1110, GY - 100, prog(e.t, 3.0, 5), '#d8b8a0', 12, 50);
    },
    sfx: [[3.0, 'shatter']],
  }],
  ['c11_views', {
    d: 8, set: 'park', mood: 'golden', setO: { tod: 'dusk' }, bars: 'wide', blurBg: 20, veil: 0.55,
    cam: { z: [1.0, 1.04] },
    ui: (g, e) => {
      g.save(); g.translate(460, 560); g.rotate(-0.06); g.scale(6.4, 6.4);
      phone(g, 0, 0, 1, 0, '#1a2250');
      g.restore();
      g.save(); g.translate(460, 560); g.rotate(-0.06);
      g.fillStyle = 'rgba(255,255,255,0.9)'; poly(g, [[-30, -40], [-30, 40], [40, 0]]); g.fill();
      g.restore();
      const p = prog(e.t, 0.6, 6.5);
      dataCard(g, { title: 'VIEWS', value: 1_200_000, x: 880, y: 250, w: 760, h: 440, p: prog(e.t, 0.4, 1.4) * 1 + 0 * p, color: S.gold, fmt: (v) => v < 1000 ? String(Math.round(v)) : v < 1e6 ? (v / 1000).toFixed(0) + 'K' : (v / 1e6).toFixed(1) + 'M', curve: Array.from({ length: 30 }, (_, i) => Math.pow(1.35, i)) });
    },
    sfx: [[0.6, 'counter']],
  }],
  ['c12_highFive', {
    d: 5, set: 'park', mood: 'golden', setO: { tod: 'dusk' }, bars: 'scope', rim: [1, -0.3],
    cam: { z: [1.0, 1.12], x: [0, 30] },
    chars: [
      YOU(880, GY, [[0, 'stand'], [1.2, PO('stand', { na: [150, 10] })], [2.0, PO('cheer', {})]], [[0, 'happy'], [2, 'joy']], { rim: true, f: 1 }),
      MINA(1040, GY, [[0, 'stand'], [1.2, PO('stand', { na: [150, 10] })], [2.0, 'cheer']], [[0, 'happy'], [2, 'joy']], { f: -1 }),
    ],
    fg: (g, e) => { sparks(g, 960, GY - 330, prog(e.t, 1.6, 2.4), '#ffe08a', 16, 220); },
    sfx: [[1.6, 'clap']],
  }],
];
void line; void rgba; void dust; void badge; void callout; void BRICK; void clamp; void FONT;
