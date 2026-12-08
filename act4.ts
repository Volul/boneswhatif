import { ShotSpec, mv } from '../engine/director';
import { YOU, MINA, DR, MOM, EXTRA, PO, chapter, GY, W, H, S, prog, ease, clamp, G, Env, text, FONT } from './common';
import { shockRing, dustBurst, sparks, speedLines, godRays } from '../engine/fx';
import { badge, callout, readout, dataCard, skullBrain } from '../engine/ui';
import { phone, hospBed, monitor, block } from '../engine/props';
import { xrayPanel, solve, POSES, drawFigure, CAST, poseAt } from '../engine/figure';
import { line, circle, shade, rgba, hash, poly, rrect, glow } from '../engine/core';
import { cracks } from './act0';

const GREEN = '#7fe8b0', RED = '#ff6a5a';
const jp = (name: string, x: number, y: number, s: number) => { const J = solve(POSES[name]); return (k: string) => [x + (J as any)[k][0] * s, y + (J as any)[k][1] * s]; };
const mPhone = (g: G, J: any) => phone(g, J.nH[0] + 10, J.nH[1] - 26, 1.0, 0.2);
const heart = (g: G, x: number, y: number, s: number, col: string) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 20;
  g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-30, -6, -16, -26, 0, -10); g.bezierCurveTo(16, -26, 30, -6, 0, 14); g.fill(); g.restore();
};
const bubble = (g: G, s: string, x: number, y: number, p: number, col = '#ffffff') => {
  if (p <= 0) return;
  const k = ease.outBack(clamp(p));
  g.save(); g.translate(x, y); g.scale(k, k);
  const w = s.length * 25 + 60;
  g.fillStyle = 'rgba(12,10,30,0.88)'; rrect(g, -w / 2, -36, w, 72, 36); g.fill();
  g.strokeStyle = col; g.lineWidth = 3; rrect(g, -w / 2, -36, w, 72, 36); g.stroke();
  text(g, s, 0, 2, 32, col, { align: 'c', font: FONT.label, weight: 900 });
  g.restore();
};
const bedsideSeat = (g: G, x: number) => { g.fillStyle = '#4a3a5a'; g.fillRect(x - 40, GY - 46, 80, 46); g.fillStyle = '#6a5a7a'; g.fillRect(x - 46, GY - 54, 92, 12); };

export const act4: [string, ShotSpec][] = [
  ['e0_chapter', chapter('THE BIG IDEA', 'A TOWER. 20 FLOORS.', 4)],
  ['e1_plaza', {
    d: 8, set: 'street', mood: 'night', setO: {
      tod: 'night', lamps: true, screen: (g: G, x: number, y: number, w: number, h: number, e: Env) => {
        drawFigure(g, { x: x + w / 2, y: y + h - 50, s: 0.95, pose: poseAt([[0, 'crouch'], [1, 'jump'], [2.2, 'fall'], [2.8, 'land'], [3.6, 'thumbs']], e.t % 4.5, 0.3), outfit: CAST.you, expr: 'happy', shadow: false });
        text(g, '10× BONES', x + w / 2, y + 60, 44, '#ffc93c', { align: 'c', shadow: '#ff9a2a' });
      },
    }, bars: 'wide', in: 'dip', rim: [0, -1],
    cam: { z: [1.0, 1.12], y: [30, -20] },
    chars: [
      EXTRA(300, GY + 60, 'cheer', 'joy', { s: 1.1, seed: 2 }), EXTRA(520, GY + 90, [[0, 'stand'], [1, 'cheer']], 'happy', { s: 1.2, seed: 3 }),
      MINA(1180, GY + 40, 'film', 'joy', { draw: mPhone, s: 1.1 }), EXTRA(1420, GY + 70, 'cheer', 'joy', { s: 1.2, seed: 5 }),
      EXTRA(1640, GY + 40, [[0, 'cheer'], [2, 'stand']], 'happy', { s: 1.1, seed: 7 }), EXTRA(840, GY + 120, 'cheer', 'awe', { s: 1.3, seed: 9 }),
    ],
    sfx: [[0, 'crowd']],
  }],
  ['e2_comments', {
    d: 6, set: 'street', mood: 'night', setO: { tod: 'night' }, blurBg: 18, veil: 0.55, bars: 'wide',
    cam: { z: [1.0, 1.04] },
    ui: (g, e) => {
      g.save(); g.translate(560, 560); g.rotate(-0.05); g.scale(6.4, 6.4); phone(g, 0, 0, 1, 0, '#1a2250'); g.restore();
      bubble(g, 'DO THE TOWER!', 1120, 300, prog(e.t, 0.6, 1.1), '#ffd54a');
      bubble(g, '10× BONES = SAFE?', 1260, 460, prog(e.t, 1.8, 2.3), '#7ad0ff');
      bubble(g, '20 FLOORS!!!', 1100, 620, prog(e.t, 3.0, 3.5), '#ff8a7a');
      readout(g, 'LIKES', '3.4M', 1000, 820, prog(e.t, 4.0, 4.6), { color: S.gold, w: 380 });
    },
    sfx: [[0.6, 'pop'], [1.8, 'pop'], [3.0, 'pop']],
  }],
  ['e3_warning', {
    d: 8.5, set: 'clinic', mood: 'clinic', setO: { lightbox: (g: G, x: number, y: number, w: number, h: number) => skullBrain(g, x + w / 2, y + h / 2 + 6, 80, 0, 0) }, bars: 'wide', rim: [-1, -0.3],
    cam: { z: [1.0, 1.1], x: [-40, 40] },
    chars: [
      DR(820, GY, [[0, 'stand'], [1, 'talk'], [3.5, 'point'], [6, 'talk2']], [[0, 'worried'], [3, 'angry']], { f: -1 }),
      YOU(1260, GY, [[0, 'stand'], [3.5, 'shrug']], [[0, 'smirk'], [3.5, 'nervous']], { f: -1, rim: true }),
      MINA(1500, GY, [[0, 'cheer'], [3, 'stand'], [5, 'hips']], [[0, 'joy'], [3, 'worried']], { f: -1 }),
    ],
  }],
  ['e4_tilt', {
    d: 7, set: 'street', mood: 'night', setO: { tod: 'night', lamps: false }, bars: 'scope', in: 'dip', rim: [0.5, -1],
    cam: { z: [1.0, 1.0], x: [0, 0], y: [0, -1750] },
    bg: (g, e) => {
      const x0 = 1150, w = 420, top = GY - 2500;
      g.fillStyle = shade(e.M.wall, -0.4); g.fillRect(x0, top, w, 2500 - 90);
      g.fillStyle = shade(e.M.wall, 0.1); g.fillRect(x0 - 6, top, 6, 2500 - 90);
      for (let y = top + 40; y < GY - 160; y += 70) for (let x = x0 + 30; x < x0 + w - 40; x += 70) if (hash(x * 0.3 + y) > 0.45) { g.fillStyle = rgba(e.M.practical, 0.75); g.fillRect(x, y, 34, 40); }
      line(g, x0 + w / 2, top, x0 + w / 2, top - 200, 8, '#555');
      circle(g, x0 + w / 2, top - 200, 12, '#ff3a3a'); glow(g, x0 + w / 2, top - 200, 160, '#ff3a3a', 0.5 + 0.4 * Math.sin(e.t * 5));
    },
    chars: [YOU(760, GY, 'lookUp', 'awe', { rim: true, s: 1.1 })],
    sfx: [[0, 'riser']],
  }],
  ['e5_towerTop', {
    d: 7, set: 'roof', mood: 'night', setO: { tod: 'night', tank: false }, bars: 'scope', in: 'dip', rim: [-1, -0.3],
    cam: { z: [1.0, 1.14], x: [-60, 100] },
    fg: (g, e) => { for (let i = 0; i < 5; i++) { const x = 1500 + i * 150 + Math.sin(e.t + i) * 30, y = 260 + i * 70 + Math.cos(e.t * 1.3 + i) * 20; circle(g, x, y, 5, '#ff4a4a'); glow(g, x, y, 40, '#ff4a4a', 0.5 * (0.5 + 0.5 * Math.sin(e.t * 6 + i))); } },
    chars: [YOU(1372, GY - 148, [[0, 'stand'], [4, PO('stand', { lean: 8, head: 12 })]], [[0, 'neutral'], [4, 'nervous']], { rim: true })],
    sfx: [[0, 'wind']],
  }],
  ['e6_doubt', {
    d: 6.5, set: 'roof', mood: 'night', setO: { tod: 'night' }, blurBg: 16, veil: 0.25, bars: 'scope', rim: [1, -0.4],
    cam: { z: [1.0, 1.05] },
    chars: [YOU(900, 640, 'stand', [[0, 'worried'], [2.2, 'nervous'], [4.0, 'determined']], { big: { r: 330, tilt: mv(-0.05, 0.03, 0, 6.5) }, rim: true })],
  }],
  ['e7_fall', {
    d: 13, set: 'facade', mood: 'night', bars: 'scope', in: 'whip', rim: [-1, -0.2],
    cam: { fy: (t) => Math.min(760 - 4300 * (1 - ease.in(prog(t, 0.6, 12.0))) - 660, -20), z: [1.0, 1.04], shake: [6, 1, 12] },
    chars: [YOU(1250, (t) => GY - 4300 * (1 - ease.in(prog(t, 0.6, 12.0))), [[0, 'stand'], [0.6, 'fall'], [3, 'freefall'], [7, 'star'], [11, 'freefall']], [[0, 'nervous'], [0.8, 'scared'], [6, 'shocked'], [10, 'scared']], {
      rot: (t) => 16 * Math.sin(t * 1.4), s: 1.1, rim: true })],
    fg: (g, e) => { if (e.t > 1.4) speedLines(g, e.t, { dir: 'up', n: 26, a: 0.18 }); },
    ui: (g, e) => {
      const v = 110 * ease.out(prog(e.t, 0.8, 11));
      const hgt = Math.max(0, 60 * (1 - ease.in(prog(e.t, 0.6, 12.0))));
      readout(g, 'SPEED', `${Math.round(v)} km/h`, 150, 900, prog(e.t, 1.2, 1.8), { color: S.gold, w: 390 });
      readout(g, 'HEIGHT', `${Math.round(hgt)} m`, 580, 900, prog(e.t, 1.2, 1.8), { color: S.blueprint, w: 330 });
    },
    sfx: [[0.6, 'whoosh'], [1, 'riser']],
  }],
  ['e8_freezeXray', {
    d: 8.5, set: 'void', mood: 'void', bars: 'scope', in: 'flash', freeze: true,
    cam: { z: [1.0, 1.06] },
    bg: (g) => xrayPanel(g, 160, 110, 1600, 860),
    chars: [YOU(800, 760, 'freefall', 'blank', { s: 2.4, skel: { thick: 1.9, hl: '#ffd54a', highlight: ['femur', 'tibia', 'humerus', 'skull', 'ribs', 'spine'], glow: '#7fd8ff' } })],
    ui: (g, e) => {
      const p = jp('freefall', 800, 760, 2.4)('sh');
      const sh = Math.sin(e.t * 50) * 3 * prog(e.t, 1.5, 3);
      heart(g, p[0] + 14 + sh, p[1] + 50, 1.5 + 0.2 * Math.sin(e.t * 9), RED);
      callout(g, 1000, 320, 1250, 260, 'BONES: 10×', prog(e.t, 0.8, 1.6), { color: S.gold });
      callout(g, p[0] + 20, p[1] + 50, 1250, 540, 'ORGANS: STILL 1×', prog(e.t, 3.0, 3.8), { color: RED, sub: 'heart, lungs, brain' });
    },
    sfx: [[0, 'freeze'], [3.2, 'heart']],
  }],
  ['e9_black', { d: 2.5, bars: 'none', raw: (g, e) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }, noGrade: true, sfx: [[1.2, 'impact']] }],
  ['e10_impact', {
    d: 6, set: 'facade', mood: 'night', bars: 'scope', in: 'cut', rim: [-1, -0.2],
    cam: { z: [1.05, 1.18], y: [0, 10], shake: [34, 0.4, 2.0] },
    chars: [YOU(1000, mv(GY - 700, GY, 0, 0.4, ease.in), [[0, 'fall'], [0.38, 'land'], [1.4, 'lying']], [[0, 'scared'], [0.4, 'pain'], [2, 'dizzy']], { s: 1.3, rim: true, rot: (t) => (t > 1.4 ? 180 * ease.out(prog(t, 1.4, 2.2)) : 0) })],
    fg: (g, e) => { cracks(g, 1000, GY, prog(e.t, 0.4, 1.1)); dustBurst(g, 1000, GY, prog(e.t, 0.4, 3.0), '#9aa8d0', 16, 80); shockRing(g, 1000, GY + 10, prog(e.t, 0.4, 1.5), 380, '#bcd2ff', 0.18); },
    ui: (g, e) => { if (e.t > 0.38 && e.t < 0.5) { g.fillStyle = `rgba(255,255,255,${0.7 * (1 - prog(e.t, 0.38, 0.5))})`; g.fillRect(0, 0, W, H); } },
    sfx: [[0.4, 'impact'], [0.42, 'crack']],
  }],
  ['e11_hospital', {
    d: 11, set: 'clinic', mood: 'interiorCool', bars: 'wide', in: 'dip', rim: [-1, -0.3],
    cam: { z: [1.0, 1.12], x: [-60, 60] },
    bg: (g, e) => { hospBed(g, e.M, 880, GY - 6); monitor(g, 1560, 300, e.t, { color: '#6bff9a', hr: 1.0 }); bedsideSeat(g, 780); },
    chars: [
      YOU(1020, GY - 150, 'lying', [[0, 'sleepy'], [6, 'sad']], { f: 1, rim: true }),
      MINA(780, GY, 'sit', [[0, 'worried'], [5, 'sad']], { f: 1 }),
      MOM(1480, GY, [[0, 'stand'], [4, 'cry']], [[0, 'worried'], [4, 'cry']], { f: -1 }),
    ],
    sfx: [[0, 'beep'], [1, 'beep'], [2, 'beep'], [3, 'beep'], [4, 'beep'], [5, 'beep'], [6, 'beep'], [7, 'beep'], [8, 'beep'], [9, 'beep'], [10, 'beep']],
  }],
  ['e12_results', {
    d: 9, set: 'clinic', mood: 'clinic', setO: {
      lightbox: (g: G, x: number, y: number, w: number, h: number) => {
        const J = solve(POSES.stand);
        g.save(); g.translate(x + w / 2, y + h - 14); g.scale(0.78, 0.78);
        const { drawSkeleton } = require_ds; drawSkeleton(g, J, { color: '#2a4a70', thick: 0.9 }); g.restore();
      },
    }, bars: 'wide', rim: [-1, -0.3],
    cam: { z: [1.0, 1.1], x: [-30, 30] },
    chars: [
      DR(1000, GY, [[0, 'stand'], [1.2, 'point'], [5, 'talk']], [[0, 'thinking'], [1.5, 'neutral'], [5, 'worried']], { f: -1 }),
      YOU(1450, GY - 136, [[0, 'sit'], [3, PO('sit', { head: 12, lean: 12 })]], [[0, 'sad'], [3, 'sad']], { f: -1, rim: true }),
    ],
    ui: (g, e) => {
      readout(g, 'BONE FRACTURES', '0', 1280, 330, prog(e.t, 1.8, 2.6), { color: GREEN, w: 520, align: 'c' });
      readout(g, 'INTERNAL INJURIES', 'SEVERE', 1280, 450, prog(e.t, 3.6, 4.4), { color: RED, w: 520, align: 'c' });
    },
  }],
  ['e13_hand', {
    d: 7.5, set: 'clinic', mood: 'interiorCool', bars: 'scope', rim: [-1, -0.3],
    cam: { z: [1.05, 1.2], x: [0, -60], y: [0, -30] },
    bg: (g, e) => { hospBed(g, e.M, 880, GY - 6); monitor(g, 1560, 300, e.t, { color: '#6bff9a', hr: 0.9 }); bedsideSeat(g, 780); },
    chars: [
      YOU(1020, GY - 150, 'lying', [[0, 'sad'], [4, 'smile']], { f: 1, rim: true }),
      MINA(780, GY, [[0, 'sit'], [2, PO('sit', { na: [70, 20], head: 10, lean: 12 })]], [[0, 'sad'], [3.5, 'smile']], { f: 1 }),
    ],
    fg: (g, e) => { phone(g, 700, GY - 10, 1.0, 1.4, '#1a2250'); },
    sfx: [[0, 'beep'], [1, 'beep'], [2, 'beep'], [3, 'beep'], [4, 'beep'], [5, 'beep'], [6, 'beep'], [7, 'beep']],
  }],
];
import * as require_ds from '../engine/figure';
void DR; void hash; void poly; void block; void godRays; void sparks; void H; void shade; void readout; void dataCard; void badge;
