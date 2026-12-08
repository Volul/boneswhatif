import { ShotSpec, mv } from '../engine/director';
import { YOU, MINA, MOM, PO, chapter, GY, W, H, S, prog, ease, clamp, G, Env, text, FONT } from './common';
import { shockRing, dust, sparks, dustBurst } from '../engine/fx';
import { badge, callout, compareBars, dataCard, readout, boneSection, bigLine } from '../engine/ui';
import { xrayPanel } from '../engine/figure';
import { rrect, poly, shade, rgba, hash, glow } from '../engine/core';
import { block } from '../engine/props';

const blanket = (g: G, M: any) => {
  g.fillStyle = shade('#4a5a9a', -0.2); rrect(g, 360, GY - 200, 410, 56, 20); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.12)'; rrect(g, 366, GY - 200, 398, 14, 7); g.fill();
};
const chest = (g: G, x: number, y: number, p: number) => {
  const c = '#8a6048';
  const e = ease.out(clamp(p));
  const half = (dx: number, rot: number, off: number) => {
    g.save(); g.translate(x + dx + off * e, y); g.rotate(rot * e);
    g.fillStyle = shade(c, -0.35); g.fillRect(-dx * 0 - (dx < 0 ? 70 : 0), -72, 70, 72);
    g.fillStyle = shade(c, -0.15); g.fillRect(-(dx < 0 ? 74 : 0), -80, 74, 12);
    g.restore();
  };
  half(-0.001, -0.5, -70); half(0.001, 0.45, 80);
};
const zzz = (g: G, e: Env, x: number, y: number) => {
  for (let i = 0; i < 3; i++) {
    const k = ((e.t * 0.35 + i / 3) % 1);
    text(g, 'Z', x + k * 70 + i * 6, y - k * 200, 36 + i * 10, rgba('#dfe8ff', 1 - k), { font: FONT.title });
  }
};
const bigClock = (g: G, e: Env) => {
  const t = e.t;
  const flick = t > 2.9 && t < 3.3 && Math.floor(t * 30) % 2 === 0;
  const s = t < 3.1 ? '11:59' : '12:00';
  g.fillStyle = '#0e0810'; rrect(g, 560, 300, 800, 380, 40); g.fill();
  g.strokeStyle = '#3a2030'; g.lineWidth = 8; rrect(g, 560, 300, 800, 380, 40); g.stroke();
  glow(g, 960, 490, 700, t < 3.1 ? '#ff3a2a' : '#7fb8ff', 0.4);
  if (!flick) text(g, s, 960, 490, 250, t < 3.1 ? '#ff5a46' : '#cfe4ff', { font: 'monospace', weight: 700, align: 'c', shadow: t < 3.1 ? '#ff2a1a' : '#6fb0ff', blur: 40 });
  if (t > 3.1) shockRing(g, 960, 490, prog(t, 3.1, 4.5), 900, '#9fd0ff', 0.6);
};

export const act1: [string, ShotSpec][] = [
  ['a0_chapter', chapter('THE NIGHT BEFORE', undefined, 3.5)],
  ['a1_bedNight', {
    d: 8, set: 'room', mood: 'interiorCool', setO: { win: 'night', clock: '11:58' }, bars: 'wide', in: 'dip',
    cam: { z: [1.0, 1.12], x: [140, -60], y: [-20, -30] },
    rim: [1, -0.3],
    chars: [YOU(340, GY - 162, 'sleeping', 'sleepy', { still: false, rim: true })],
    fg: (g, e) => { blanket(g, e.M); zzz(g, e, 250, GY - 240); },
    sfx: [[0, 'night']],
  }],
  ['a2_clock', {
    d: 5.5, set: 'room', mood: 'interiorCool', setO: { win: 'night', clock: '11:59' }, blurBg: 18, veil: 0.35, bars: 'wide',
    cam: { z: [1.0, 1.06] },
    ui: (g, e) => bigClock(g, e),
    sfx: [[0, 'tick'], [1, 'tick'], [2, 'tick'], [3.1, 'impact']],
  }],
  ['a3_xray', {
    d: 9, set: 'void', mood: 'void', bars: 'scope', in: 'flash', rim: [-1, -0.2],
    cam: { z: [1.0, 1.06] },
    bg: (g) => xrayPanel(g, 160, 110, 1600, 860),
    chars: [YOU(860, 700, 'sleeping', 'blank', { s: 2.3, skel: { thick: mv(1, 2.3, 3.2, 5.2), hl: '#ffd54a', highlight: ['femur', 'tibia', 'humerus'], glow: '#7fd8ff', pulse: (t) => 0.5 + 0.5 * Math.sin(t * 5) } })],
    ui: (g, e) => {
      callout(g, 1010, 640, 1150, 330, 'FEMUR', prog(e.t, 1.2, 2.0), { sub: 'longest bone in the body' });
      callout(g, 640, 640, 300, 760, 'SKULL', prog(e.t, 2.0, 2.8), { sub: 'protects the brain' });
      badge(g, '10×', prog(e.t, 3.4, 4.0), { x: 1480, y: 760, size: 110, sub: 'STRONGER' });
      if (e.t > 3.3 && e.t < 3.6) { g.fillStyle = `rgba(160,220,255,${0.5 * (1 - prog(e.t, 3.3, 3.6))})`; g.fillRect(0, 0, W, H); }
    },
    sfx: [[0, 'hum'], [3.3, 'impact'], [3.4, 'shimmer']],
  }],
  ['a4_morning', {
    d: 7, set: 'room', mood: 'interiorWarm', setO: { win: 'morning', clock: '7:30' }, bars: 'wide', in: 'dip',
    cam: { z: [1.0, 1.1], x: [-60, 90] }, rim: [1, -0.3],
    chars: [YOU(340, GY - 162, [[0, 'sleeping'], [1.4, 'sitUp'], [3.2, PO('sitUp', { na: [165, 10], fa: [160, 10], head: -12, lean: -4 })], [5.2, 'sitUp']], [[0, 'sleepy'], [3.2, 'surprised'], [4.6, 'happy']], { rim: true })],
    fg: (g, e) => blanket(g, e.M),
  }],
  ['a5_toeStub', {
    d: 8, set: 'room', mood: 'interiorWarm', setO: { win: 'morning', clock: '7:31' }, bars: 'wide',
    cam: { z: [1.0, 1.12], x: [0, 150], shake: [22, 2.3, 3.3] }, rim: [1, -0.3],
    bg: (g, e) => { chest(g, 960, GY - 6, prog(e.t, 2.3, 3.6)); },
    chars: [YOU(mv(430, 830, 0, 2.2, ease.lin), GY, [[0, 'walk'], [2.0, 'kick'], [2.6, 'hop'], [5.6, 'stand']], [[0, 'happy'], [2.0, 'smile'], [2.4, 'pain'], [4.6, 'surprised']], {
      up: (t) => (t > 2.8 && t < 4.6 ? Math.abs(Math.sin((t - 2.8) * 6)) * 48 * (1 - prog(t, 2.8, 4.6)) : 0), rim: true,
    })],
    fg: (g, e) => {
      sparks(g, 905, GY - 40, prog(e.t, 2.3, 2.8), '#ffe08a', 12, 150);
      dustBurst(g, 960, GY - 6, prog(e.t, 2.3, 3.8), '#d8c8b0', 10, 40);
    },
    ui: (g, e) => { if (e.t > 2.4 && e.t < 3.4) text(g, '!', W * 0.62, 300, 160, S.gold, { align: 'c', alpha: 1 - prog(e.t, 2.8, 3.4), shadow: '#ff9a2a' }); },
    sfx: [[2.3, 'crack'], [2.35, 'thud']],
  }],
  ['a6_faceWow', {
    d: 5, set: 'room', mood: 'interiorWarm', setO: { win: 'morning' }, bars: 'wide', blurBg: 16, veil: 0.15,
    cam: { z: [1.0, 1.05] }, rim: [-1, -0.3],
    chars: [YOU(900, 650, 'stand', [[0, 'pain'], [1.4, 'surprised'], [3.0, 'awe']], { big: { r: 320, tilt: mv(0.05, -0.04, 0, 5) }, rim: true })],
  }],
  ['b1_bones206', {
    d: 10, set: 'blueprint', mood: 'void', bars: 'none', in: 'zoom' as any,
    cam: { z: [1.0, 1.04] },
    chars: [YOU(560, 900, 'stand', 'blank', { s: 2.5, skel: { color: '#cfeaff', glow: '#4aa8ff', pulse: (t) => 0.5 + 0.5 * Math.sin(t * 3) } })],
    ui: (g, e) => {
      dataCard(g, { title: 'BONES IN AN ADULT', value: 206, x: 1060, y: 190, w: 640, h: 230, p: prog(e.t, 0.6, 2.4), color: S.blueprint });
      readout(g, 'SKELETON ≈ SHARE OF BODY WEIGHT', '≈ 15 %', 1060, 560, prog(e.t, 3.5, 4.5), { w: 640, color: S.gold });
      readout(g, 'LIVING TISSUE THAT REBUILDS ITSELF', 'ALWAYS', 1060, 700, prog(e.t, 5.5, 6.5), { w: 640, color: '#7fe8b0' });
    },
    sfx: [[0.6, 'blip'], [3.5, 'blip'], [5.5, 'blip']],
  }],
  ['b2_boneInside', {
    d: 10, set: 'blueprint', mood: 'void', bars: 'none',
    cam: { z: [1.0, 1.04] },
    ui: (g, e) => {
      const th = 0.24 + 0.3 * ease.inOut(prog(e.t, 5.6, 7.4));
      boneSection(g, 620, 540, 300, prog(e.t, 0.2, 1.4), { thick: th });
      callout(g, 620 + 250, 540 - 120, 1080, 280, 'COMPACT BONE', prog(e.t, 2.0, 2.8), { sub: 'the hard outer shell' });
      callout(g, 620 + 40, 540 + 30, 1080, 520, 'SPONGY LATTICE', prog(e.t, 3.0, 3.8), { sub: 'light, with tiny struts', color: '#ffc27a' });
      callout(g, 620 + 40, 540 + 200, 1080, 760, 'YOUR BONES, NOW', prog(e.t, 6.4, 7.2), { sub: 'shell ×10 stronger', color: S.gold });
      badge(g, '10×', prog(e.t, 7.2, 7.9), { x: 1620, y: 220, size: 100 });
    },
    sfx: [[0.3, 'blip'], [2.0, 'blip'], [3.0, 'blip'], [6.0, 'shimmer']],
  }],
  ['b3_compare', {
    d: 13, set: 'blueprint', mood: 'void', bars: 'none',
    cam: { z: [1.0, 1.03] },
    ui: (g, e) => {
      bigLine(g, 'HOW STRONG IS 10×?', prog(e.t, 0, 1), { y: 120, size: 64, fadeOut: 1 });
      compareBars(g, [
        { label: 'CONCRETE', value: 30, color: '#9aa3b8', unit: 'MPa' },
        { label: 'YOUR BONES (BEFORE)', value: 170, color: '#f2ead8', unit: 'MPa' },
        { label: 'STRUCTURAL STEEL', value: 250, color: '#8fb4e0', unit: 'MPa' },
        { label: 'TITANIUM ALLOY', value: 900, color: '#7ad0ff', unit: 'MPa' },
        { label: 'YOUR BONES (10×)', value: 1700, color: S.gold, unit: 'MPa' },
      ], 240, 250, 880, prog(e.t, 0.8, 9.5), { rowH: 112, sqrt: true });
      text(g, '≈ COMPRESSIVE STRENGTH, ROUGH VALUES', W / 2, 1000, 24, S.blueprint, { align: 'c', font: FONT.label, weight: 800, sp: 3, alpha: prog(e.t, 8, 9) });
    },
    sfx: [[1.0, 'blip'], [3.0, 'blip'], [5, 'blip'], [7, 'blip'], [9, 'stinger']],
  }],
  ['a7_hands', {
    d: 5.5, set: 'room', mood: 'interiorWarm', setO: { win: 'morning' }, bars: 'wide', in: 'cut',
    cam: { z: [1.05, 1.2], x: [0, 100], y: [0, -40] }, rim: [1, -0.3],
    chars: [YOU(700, GY - 129, 'sit', [[0, 'confused'], [2.6, 'awe']], { rim: true, f: 1,
      pose: [[0, 'sit'], [1.0, PO('sit', { na: [96, 70], fa: [88, 78], head: 10, lean: 4 })]] })],
  }],
  ['a8_minaIn', {
    d: 8, set: 'room', mood: 'interiorWarm', setO: { win: 'morning' }, bars: 'wide',
    cam: { z: [1.0, 1.08], x: [100, 0] }, rim: [1, -0.3],
    bg: (g) => chest(g, 960, GY - 6, 1),
    chars: [
      YOU(720, GY, [[0, 'stand'], [3.6, 'shrug'], [5.5, 'point']], [[0, 'nervous'], [3.6, 'smirk'], [5.6, 'happy']], { rim: true }),
      MINA(mv(2150, 1240, 0, 3.0, ease.lin), GY, [[0, 'walk'], [3.0, 'stand'], [3.6, 'pointDown'], [5.2, 'cheer']], [[0, 'smile'], [3.0, 'shocked'], [5.0, 'joy']], { f: -1, s: 1.0 }),
    ],
    sfx: [[2.8, 'blip'], [5.2, 'cheer']],
  }],
  ['a9_kitchen', {
    d: 9, set: 'kitchen', mood: 'interiorWarm', setO: { table: false }, bars: 'wide', in: 'cut',
    cam: { z: [1.0, 1.1], x: [-40, 60] }, rim: [-1, -0.3],
    bg: (g, e) => {
      const p = ease.in(prog(e.t, 3.0, 3.9));
      const x = 1000, y = GY - 70;
      g.save(); g.translate(x + 400, y - 120); g.rotate(p * 0.42); g.translate(-(x + 400), -(y - 120));
      g.fillStyle = shade('#8a6048', -0.45); rrect(g, x, y - 120, 400, 22, 6); g.fill();
      g.fillRect(x + 340, y - 100, 16, 100);
      if (p < 0.02) g.fillRect(x + 30, y - 100, 16, 100);
      const bx = p * 120;
      g.fillStyle = '#d8d0e0'; g.beginPath(); g.ellipse(x + 130 + bx * 0.4, y - 130 - p * 30, 34, 12, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(x + 270 + bx * 0.2, y - 130, 34, 12, 0, 0, Math.PI * 2); g.fill();
      g.restore();
      if (p > 0.3) { dustBurst(g, 1030, GY - 40, prog(e.t, 3.5, 5.5), '#f4e8c8', 14, 40); }
    },
    chars: [
      MOM(1560, GY, [[0, 'stand'], [3.2, PO('stand', { na: [100, 50], fa: [100, 40], lean: -8 })]], [[0, 'smile'], [3.4, 'shocked']], { f: -1, s: 1.0 }),
      YOU(mv(600, 940, 0.2, 3.0, ease.lin), GY, [[0, 'walk'], [2.9, 'hop'], [4.8, 'hips']], [[0, 'happy'], [3.1, 'pain'], [4.8, 'nervous']], {
        up: (t) => (t > 3.0 && t < 4.4 ? Math.abs(Math.sin((t - 3.0) * 6)) * 36 * (1 - prog(t, 3, 4.4)) : 0), rim: true,
      }),
    ],
    ui: (g, e) => { if (e.t > 3.1 && e.t < 4.1) text(g, '!?', W * 0.72, 330, 140, S.gold, { align: 'c', alpha: 1 - prog(e.t, 3.6, 4.1), shadow: '#ff9a2a' }); },
    sfx: [[3.0, 'crack'], [3.5, 'crash']],
  }],
];
void MINA; void H; void block; void poly; void hash; void dust; void rgba;
