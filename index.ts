import { buildTimeline, ShotSpec } from '../engine/director';
import { act0 } from './act0';
import { act1 } from './act1';
import { act2 } from './act2';
import { act3 } from './act3';
import { act4 } from './act4';
import { act5 } from './act5';

const RAW: [string, ShotSpec][] = [...act0, ...act1, ...act2, ...act3, ...act4, ...act5];
// Shots whose action is timed to the whole duration keep their length; the rest breathe a little longer to land on 10:00.
const FIXED = new Set(['e7_fall', 'e9_black', 'e10_impact', 'd7_crash', 'h4_freeze', 'h5_impact', 'h6_standUp', 'r0_real']);
export const TARGET = 600;
const fixedSum = RAW.filter(([id]) => FIXED.has(id)).reduce((a, [, s]) => a + s.d, 0);
const flexSum = RAW.filter(([id]) => !FIXED.has(id)).reduce((a, [, s]) => a + s.d, 0);
const K = (TARGET - fixedSum) / flexSum;

export const LIST: [string, ShotSpec][] = RAW.map(([id, s]) => [id, FIXED.has(id) ? s : { ...s, d: s.d * K }]);
export const SHOTS = buildTimeline(LIST);
export const DURATION = SHOTS[SHOTS.length - 1].end;

export const CHAPTERS: { id: string; name: string }[] = [
  { id: 'h1_roofWide', name: 'Cold open' },
  { id: 'a0_chapter', name: 'The night before' },
  { id: 'b1_bones206', name: 'What bone is' },
  { id: 'c0_chapter', name: 'The tests' },
  { id: 'd0_chapter', name: 'Weak links' },
  { id: 'e0_chapter', name: 'The tower' },
  { id: 'e11_hospital', name: 'Aftermath' },
  { id: 'r0_real', name: 'Is it real?' },
  { id: 'f1_roofDawn', name: 'Ending' },
].map((c) => ({ ...c }));
export const chapterTime = (id: string) => SHOTS.find((s) => s.id === id)?.start ?? 0;

// ---- sound plan ----
export const SFX_EVENTS: { T: number; name: string }[] = SHOTS.flatMap((s) => (s.spec.sfx || []).map(([t, name]) => ({ T: s.start + t, name }))).sort((a, b) => a.T - b.T);
export function moodAt(T: number): string {
  const s = SHOTS.find((x) => T >= x.start && T < x.end) || SHOTS[SHOTS.length - 1];
  const id = s.id;
  if (/^e(7|8|10)/.test(id)) return 'epic';
  if (/^e(11|12|13)/.test(id)) return 'sad';
  if (/^e/.test(id) || /^d(3|4|8|9|11|12)/.test(id)) return 'tension';
  if (/^h[1-6]/.test(id)) return 'tension';
  if (/^h7/.test(id)) return 'epic';
  if (/^(a|b)/.test(id)) return /^a(1|2)/.test(id) ? 'calm' : 'wonder';
  if (/^c/.test(id)) return 'playful';
  if (/^d/.test(id)) return 'playful';
  if (/^r/.test(id)) return 'wonder';
  if (/^f/.test(id)) return 'hopeful';
  return 'calm';
}
