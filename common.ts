import { CharSpec, Num, ShotSpec } from '../engine/director';
import { Keys, PoseKey, POSES, Pose } from '../engine/figure';
import { G, W, H, S, clamp, prog, ease, text, GY, FONT, glow } from '../engine/core';
import { Env } from '../engine/fx';
import { bigLine } from '../engine/ui';

export { GY, W, H, S, clamp, prog, ease, text, FONT, glow };
export type { Env, ShotSpec, Num, CharSpec, G };

/** pose with overrides */
export const PO = (name: string, over: Partial<Pose>): Pose => ({ ...POSES[name], ...over });

const mk = (c: string) => (x: Num, y: Num = GY, pose: Keys<PoseKey> = 'stand', expr: Keys<string> = 'neutral', o: Partial<CharSpec> = {}): CharSpec => ({ c, x, y, pose, expr, ...o });
export const YOU = mk('you');
export const MINA = mk('mina');
export const DR = mk('okafor');
export const COACH = mk('coach');
export const BRICK = mk('brick');
export const MOM = mk('mom');
export const EXTRA = mk('extra');
export const KID = mk('extraKid');
export const WORKER = mk('worker');

/** black chapter / transition card */
export const chapter = (title: string, sub: string | undefined, d = 4, o: Partial<ShotSpec> = {}): ShotSpec => ({
  d, bars: 'none', in: 'dip',
  raw: (g: G, e: Env) => {
    g.fillStyle = '#05060e'; g.fillRect(0, 0, W, H);
    glow(g, W / 2, H / 2, 900, '#2a4a9a', 0.25);
    bigLine(g, title, prog(e.t, 0.2, 1.2), { sub, fadeOut: clamp((e.d - e.t) / 0.5) });
  },
  ...o,
});
export const pf = prog;
