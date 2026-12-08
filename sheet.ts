import { createCanvas } from 'canvas';
import fs from 'fs';
(globalThis as any).__mkCanvas = (w: number, h: number) => createCanvas(w, h);
import { renderFrame } from '../src/engine/director';
import { SHOTS, DURATION } from '../src/story/index';
import { W, H } from '../src/engine/core';

const args = process.argv.slice(2);
const get = (k: string, d: string) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const from = +get('from', '0'), to = +get('to', String(SHOTS.length - 1));
const at = get('at', '0.5').split(',').map(Number);
const out = get('out', 'build_sheet.png');
const cols = +get('cols', '3');
const sc = +get('scale', '0.33');
const tw = Math.round(W * sc), th = Math.round(H * sc);
const items: { id: string; t: number }[] = [];
for (let i = from; i <= Math.min(to, SHOTS.length - 1); i++) for (const a of at) items.push({ id: SHOTS[i].id, t: SHOTS[i].start + SHOTS[i].spec.d * a });
const rows = Math.ceil(items.length / cols);
const sheet = createCanvas(tw * cols, th * rows);
const sg = sheet.getContext('2d') as any;
sg.fillStyle = '#222'; sg.fillRect(0, 0, sheet.width, sheet.height);
items.forEach((it, i) => {
  const c = createCanvas(tw, th);
  const g = c.getContext('2d') as any;
  try { renderFrame(g, SHOTS, it.t, Math.floor(it.t * 24), sc); } catch (e: any) { g.fillStyle = '#a00'; g.fillRect(0, 0, tw, th); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(String(e.message).slice(0, 60), 8, 30); console.log('ERR', it.id, e.stack?.split('\n').slice(0, 3).join(' | ')); }
  const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
  sg.drawImage(c, x, y);
  sg.fillStyle = 'rgba(0,0,0,0.6)'; sg.fillRect(x, y, 260, 20);
  sg.fillStyle = '#fff'; sg.font = '14px sans-serif'; sg.fillText(`${SHOTS.findIndex((s) => s.id === it.id)} ${it.id} ${it.t.toFixed(1)}`, x + 6, y + 15);
});
fs.writeFileSync(out, sheet.toBuffer('image/png'));
console.log('shots', SHOTS.length, 'duration', DURATION.toFixed(1));
