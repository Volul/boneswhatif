import { ShotSpec, mv } from '../engine/director';
import { YOU, MINA, DR, COACH, BRICK, MOM, EXTRA, PO, chapter, GY, W, H, S, prog, ease, clamp, G, Env, text, FONT } from './common';
import { sparks, godRays } from '../engine/fx';
import { badge, callout, readout, dataCard, bigLine, pedigree, chain, endScreen } from '../engine/ui';
import { door } from '../engine/props';
import { rgba, circle, line, rrect, shade, glow } from '../engine/core';

const GREEN = '#7fe8b0', RED = '#ff6a5a';

const femur = (g: G, p: number, t: number) => {
  g.save(); g.translate(560, 140);
  const a = clamp(p * 2);
  g.globalAlpha = a;
  g.beginPath();
  g.arc(-110, 150, 82, 0, Math.PI * 2);
  g.rect(-62, 200, 130, 560);
  g.fillStyle = 'rgba(242,234,216,0.12)'; g.fill();
  g.strokeStyle = '#f2ead8'; g.lineWidth = 6;
  g.beginPath(); g.arc(-110, 150, 82, 0.4, Math.PI * 2 - 0.2); g.lineTo(-62, 120); g.lineTo(-62, 790); g.moveTo(68, 200); g.lineTo(68, 790); g.moveTo(-62, 120); g.lineTo(68, 200); g.stroke();
  // trabecular struts follow the load path
  const grow = ease.inOut(prog(t, 3, 8));
  for (let i = 0; i < 9; i++) {
    g.strokeStyle = rgba(i % 3 === 0 ? S.gold : '#ffe2a0', 0.4 + 0.5 * prog(t, 1.4 + i * 0.15, 2.4 + i * 0.15));
    g.lineWidth = 2.5 + grow * 3.5;
    g.beginPath(); g.moveTo(-170 + i * 14, 110 + i * 10);
    g.quadraticCurveTo(-40 + i * 6, 190 + i * 8, 10 + i * 6, 330 + i * 22); g.stroke();
    g.beginPath(); g.moveTo(-100 + i * 8, 220 - i * 4);
    g.quadraticCurveTo(-60 + i * 2, 280 + i * 14, -40 + i * 12, 420 + i * 20); g.stroke();
  }
  g.restore();
  // load arrow
  const k = prog(t, 2.6, 3.4);
  if (k > 0) { g.save(); g.globalAlpha = k; line(g, 450, 120, 450, 200 + 30 * Math.sin(t * 6), 10, S.gold); g.fillStyle = S.gold; g.beginPath(); g.moveTo(425, 190); g.lineTo(475, 190); g.lineTo(450, 235); g.fill(); g.restore(); }
};
const beam = (g: G, x: number, y: number, len: number, p: number, col: string, snap: boolean) => {
  const def = (snap ? 26 : 70) * ease.out(clamp(p * 1.6));
  g.save();
  g.lineWidth = 34; g.lineCap = 'round'; g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 14;
  line(g, x - len / 2 - 20, y + 60, x - len / 2 - 20, y + 120, 14, '#2a4a70'); line(g, x + len / 2 + 20, y + 60, x + len / 2 + 20, y + 120, 14, '#2a4a70');
  if (snap && p > 0.6) {
    const k = ease.out(prog(p, 0.6, 1));
    g.beginPath(); g.moveTo(x - len / 2, y); g.quadraticCurveTo(x - len / 4, y + 14 + k * 30, x - 8 - k * 20, y + 20 + k * 120); g.stroke();
    g.beginPath(); g.moveTo(x + len / 2, y); g.quadraticCurveTo(x + len / 4, y + 14 + k * 30, x + 8 + k * 20, y + 20 + k * 120); g.stroke();
    sparks(g, x, y + 10, k, '#ffffff', 10, 120);
  } else {
    g.beginPath(); g.moveTo(x - len / 2, y); g.quadraticCurveTo(x, y + def * 2, x + len / 2, y); g.stroke();
  }
  g.restore();
  const k = clamp(p * 3);
  g.save(); g.globalAlpha = k; line(g, x, y - 150 + (1 - k) * 30, x, y - 60 + def, 8, '#ffffff');
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 20, y - 70 + def); g.lineTo(x + 20, y - 70 + def); g.lineTo(x, y - 36 + def); g.fill(); g.restore();
};
const ring = (g: G, cx: number, cy: number, r: number, t: number) => {
  for (let i = 0; i < 10; i++) {
    const a0 = -Math.PI / 2 + (i / 10) * Math.PI * 2 + 0.03, a1 = -Math.PI / 2 + ((i + 1) / 10) * Math.PI * 2 - 0.03;
    const k = prog(t, 1.0 + i * 0.55, 1.6 + i * 0.55);
    g.strokeStyle = k > 0 ? rgba(S.gold, 0.35 + 0.65 * k) : 'rgba(143,208,255,0.25)';
    g.lineWidth = 46; g.shadowColor = S.gold; g.shadowBlur = k > 0 ? 18 * k : 0;
    g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
    const am = (a0 + a1) / 2;
    g.shadowBlur = 0;
    text(g, String(i + 1), cx + Math.cos(am) * (r + 62), cy + Math.sin(am) * (r + 62), 30, S.blueprint, { align: 'c', font: FONT.label, weight: 900 });
  }
};

export const act5: [string, ShotSpec][] = [
  ['r0_real', {
    d: 5, bars: 'none', in: 'flash', set: 'blueprint',
    ui: (g, e) => bigLine(g, 'IS ANY OF THIS REAL?', prog(e.t, 0.2, 1.2), { size: 100, fadeOut: clamp((e.d - e.t) / 0.5) }),
    sfx: [[0, 'stinger']],
  }],
  ['r1_wolff', {
    d: 11, set: 'blueprint', mood: 'void', bars: 'none',
    cam: { z: [1.0, 1.03] },
    ui: (g, e) => {
      femur(g, prog(e.t, 0.2, 1.4), e.t);
      callout(g, 450, 180, 1000, 230, 'LOAD', prog(e.t, 3.0, 3.8), { color: S.gold });
      callout(g, 560, 480, 1000, 430, 'STRUTS LINE UP WITH STRESS', prog(e.t, 4.2, 5.0), { color: S.blueprint });
      readout(g, 'TRAIN YOUR BONES', 'THEY THICKEN', 1000, 700, prog(e.t, 6.0, 6.8), { color: GREEN, w: 560 });
      readout(g, 'REAL RULE', 'WOLFF\'S LAW', 1000, 830, prog(e.t, 7.6, 8.4), { color: S.gold, w: 560 });
    },
    sfx: [[3.0, 'blip'], [6.0, 'blip']],
  }],
  ['r2_pedigree', {
    d: 13.5, set: 'blueprint', mood: 'void', bars: 'none',
    cam: { z: [1.0, 1.03] },
    ui: (g, e) => {
      pedigree(g, 560, 250, prog(e.t, 0.6, 6));
      readout(g, 'REAL FAMILIES', 'HIGH BONE MASS', 1100, 300, prog(e.t, 3.0, 3.8), { color: S.gold, w: 640 });
      readout(g, 'BROKEN BONES', 'VERY RARE', 1100, 430, prog(e.t, 6.0, 6.8), { color: GREEN, w: 640 });
      readout(g, 'THE TRADE-OFF', 'EXTRA BONE GROWTH', 1100, 560, prog(e.t, 8.6, 9.4), { color: RED, w: 640 });
      text(g, 'A RARE GENE VARIANT (LRP5) MAKES BONES DENSER', W / 2, 1000, 26, S.blueprint, { align: 'c', font: FONT.label, weight: 800, sp: 3, alpha: prog(e.t, 10, 11) });
    },
    sfx: [[0.6, 'blip'], [3, 'blip'], [6, 'blip'], [8.6, 'blip']],
  }],
  ['r3_space', {
    d: 11, set: 'blueprint', mood: 'void', bars: 'none',
    cam: { z: [1.0, 1.03] },
    chars: [YOU(560, 700, 'star', 'blank', { s: 2.2, rot: (t) => t * 14, skel: { color: '#cfeaff', glow: '#4aa8ff', thick: (t) => 1.3 - 0.5 * prog(t, 2, 9) } })],
    ui: (g, e) => {
      dataCard(g, { title: 'BONE LOST IN SPACE', value: 1, unit: '% PER MONTH', x: 1020, y: 220, w: 700, h: 360, p: prog(e.t, 0.6, 1.8), color: RED, fmt: (v) => '≈ ' + v.toFixed(0), curve: [10, 9.4, 8.6, 7.9, 7.1, 6.5, 5.8, 5.2, 4.5, 4] });
      readout(g, 'NO GRAVITY', 'BONES GET LAZY', 1020, 700, prog(e.t, 4, 4.8), { color: S.blueprint, w: 700 });
    },
    sfx: [[0.6, 'blip']],
  }],
  ['r4_renew', {
    d: 10.5, set: 'blueprint', mood: 'void', bars: 'none',
    ui: (g, e) => {
      ring(g, 960, 520, 230, e.t);
      text(g, '≈ 10 YEARS', 960, 500, 70, S.gold, { align: 'c', shadow: S.gold, blur: 20, alpha: prog(e.t, 1, 2) });
      text(g, 'ONE FULL SKELETON, REBUILT', 960, 580, 28, S.cream, { align: 'c', font: FONT.label, weight: 900, sp: 4, alpha: prog(e.t, 6, 7) });
    },
    sfx: [[1, 'tick'], [2, 'tick'], [3, 'tick'], [4, 'tick'], [5, 'tick'], [6, 'tick'], [7, 'tick']],
  }],
  ['r5_stiff', {
    d: 11.5, set: 'blueprint', mood: 'void', bars: 'none',
    ui: (g, e) => {
      bigLine(g, 'STRONGER ISN\'T ALWAYS BETTER', prog(e.t, 0, 1), { y: 130, size: 56 });
      beam(g, 560, 560, 520, prog(e.t, 1.0, 5.0), '#9fb4d0', true);
      beam(g, 1360, 560, 520, prog(e.t, 1.0, 5.0), S.gold, false);
      text(g, 'TOO STIFF = BRITTLE', 560, 840, 36, '#9fb4d0', { align: 'c', font: FONT.label, weight: 900, sp: 3, alpha: prog(e.t, 5, 6) });
      text(g, 'STRONG + A LITTLE GIVE', 1360, 840, 36, S.gold, { align: 'c', font: FONT.label, weight: 900, sp: 3, alpha: prog(e.t, 6, 7) });
    },
    sfx: [[3.2, 'snap']],
  }],
  ['r6_system', {
    d: 8.5, set: 'blueprint', mood: 'void', bars: 'none',
    ui: (g, e) => {
      chain(g, W / 2, 440, [
        { label: 'BONE', w: 34, color: S.gold, h: 66 }, { label: 'MUSCLE', w: 24, color: '#ff8a7a' }, { label: 'TENDON', w: 24, color: '#ffb46a' },
        { label: 'ORGANS', w: 24, color: '#ff6a8a' }, { label: 'BRAIN', w: 24, color: '#ff9ab0' },
      ], prog(e.t, 0.4, 3), { t: e.t });
      bigLine(g, 'A STRONGER SKELETON IS NOT A STRONGER YOU', prog(e.t, 3.5, 4.5), { y: 800, size: 46 });
    },
  }],
  ['f1_roofDawn', {
    d: 9, set: 'roof', mood: 'golden', setO: { tod: 'dawn', door: true, tank: false }, bars: 'scope', in: 'dip', rim: [-1, -0.2],
    cam: { z: [1.0, 1.12], x: [140, -60] },
    chars: [
      YOU(mv(1180, 760, 2.4, 6.4, ease.lin), GY, [[0, 'stand'], [1.4, 'think'], [2.4, 'walkSlow']], [[0, 'neutral'], [1.4, 'smile'], [4, 'happy']], { rim: true, f: (-1) as any }),
      MINA(mv(1450, 900, 3.0, 6.8, ease.lin), GY, [[0, 'stand'], [3.0, 'walkSlow']], [[0, 'smile'], [3, 'happy']], { f: -1 }),
    ],
    fg: (g, e) => godRays(g, 1000, GY - 150, { ang: Math.PI * 0.55, len: 1200, spread: 0.7, color: '#ffd9a0', a: 0.07, t: e.t }),
  }],
  ['f2_door', {
    d: 6, set: 'roof', mood: 'golden', setO: { tod: 'dawn', door: true, tank: false }, bars: 'scope', rim: [-1, -0.2],
    cam: { z: [1.15, 1.35], x: [-300, -380], y: [0, -40] },
    chars: [
      YOU(mv(760, 500, 0, 3.6, ease.lin), GY - 62, [[0, 'walkSlow'], [3.6, 'stand']], [[0, 'smile']], { f: -1, rim: true, alpha: (t) => 1 - prog(t, 3.0, 4.6), s: 0.9 }),
      MINA(mv(960, 560, 0.3, 4.2, ease.lin), GY - 62, [[0, 'walkSlow'], [4.2, 'stand']], [[0, 'happy']], { f: -1, alpha: (t) => 1 - prog(t, 3.6, 5.2), s: 0.9 }),
    ],
    sfx: [[3, 'door']],
  }],
  ['f3_end', {
    d: 16, set: 'stage', mood: 'golden', bars: 'scope', in: 'fade', rim: [0, -1],
    cam: { z: [1.0, 1.08] },
    chars: [
      MOM(480, GY + 120, 'wave', 'happy', { f: 1, s: 1.15 }), COACH(680, GY + 120, 'thumbs', 'smile', { f: 1, s: 1.15 }),
      YOU(900, GY + 140, [[0, 'stand'], [2, 'thumbs']], [[0, 'smile'], [2, 'happy']], { rim: true, s: 1.25 }),
      MINA(1120, GY + 140, 'cheer', 'joy', { f: -1, s: 1.25 }), DR(1330, GY + 120, 'wave', 'smile', { f: -1, s: 1.15 }), BRICK(1520, GY + 120, 'flex', 'smirk', { f: -1, s: 1.15 }),
    ],
    ui: (g, e) => endScreen(g, e.t),
    sfx: [[0, 'stinger']],
  }],
];
void DR; void EXTRA; void PO; void MINA; void BRICK; void MOM; void chapter; void H; void door; void shade; void glow; void circle; void rrect; void badge; void sparks;
