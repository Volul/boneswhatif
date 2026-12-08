import { createCanvas } from 'canvas';
import fs from 'fs';
(globalThis as any).__mkCanvas = (w: number, h: number) => createCanvas(w, h);
import { W, H, GY, mood, vgrad, grade, S } from '../src/engine/core';
import { drawFigure, bigFace, POSES, CAST, poseAt } from '../src/engine/figure';

const c = createCanvas(W, H);
const g = c.getContext('2d') as any;
const M = mood('dusk');
vgrad(g, 0, 0, W, H, [[0, M.sky[0]], [0.6, M.sky[1]], [1, M.sky[2]]]);
g.fillStyle = M.floor; g.fillRect(0, 0, 0, 0);
const names = ['stand', 'point', 'cheer', 'hips', 'crouch', 'sit', 'jump', 'punch', 'clutch', 'deadlift', 'walk', 'run', 'lying', 'stumble', 'facepalm', 'hop', 'land', 'think', 'film', 'star'];
const exprs = ['neutral', 'smile', 'happy', 'surprised', 'shocked', 'scared', 'worried', 'nervous', 'angry', 'determined', 'sad', 'cry', 'smirk', 'sleepy', 'thinking', 'confused', 'awe', 'pain', 'dizzy', 'joy'];
const who = ['you', 'mina', 'okafor', 'coach', 'brick', 'mom'];
names.forEach((n, i) => {
  const col = i % 10, row = Math.floor(i / 10);
  const x = 100 + col * 185, y = 300 + row * 330;
  drawFigure(g, { x, y, s: 0.8, f: 1, pose: poseAt(n, 0.3), outfit: CAST[who[i % 6]], expr: exprs[i], rim: { color: M.rim, dir: [-1, -0.3] } });
});
fs.writeFileSync('build_pose.png', c.toBuffer('image/png'));

const c2 = createCanvas(W, H);
const g2 = c2.getContext('2d') as any;
vgrad(g2, 0, 0, W, H, [[0, M.sky[0]], [1, M.sky[2]]]);
bigFace(g2, { x: 600, y: 500, r: 300, outfit: CAST.you, expr: 'determined', rim: { color: M.rim, dir: [-1, -0.4] } });
bigFace(g2, { x: 1400, y: 500, r: 260, outfit: CAST.mina, expr: 'shocked', rim: { color: M.rim, dir: [-1, -0.4] }, f: -1 });
fs.writeFileSync('build_face.png', c2.toBuffer('image/png'));
void H; void GY; void grade; void S;
