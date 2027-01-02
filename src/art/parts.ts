import type { CatLook } from '../cats';
import { poseOf } from './eight';
import { blob, Pt, ribbon, ribbonPts, rng, sample, walkAlong } from './geom';
import { Drawn, HEADS, Limb, pawShape, Pose, PoseName, POSES } from './poses';

// Which shapes make up one cat. The parts that touch share a single outline: scripts/build-outlines.ts merges them
// once and writes the result to outlines.ts, so the phone only draws finished paths.

/** Five body builds ('eight' is Not Octocat: slim, with four more legs). Motmot is his own thing: long hair that nobody has ever brushed. */
export type Build = 'slim' | 'tom' | 'chonk' | 'long' | 'eight';
export const BUILDS: Build[] = ['slim', 'tom', 'chonk', 'long', 'eight'];
export const buildOf = (L: CatLook): Build => (L.eight ? 'eight' : L.tom ? 'tom' : L.chonk ? 'chonk' : L.fluff ? 'long' : 'slim');
/** Motmot, and only Motmot, is drawn with long messy hair. */
export const isShaggy = (L: CatLook) => !!L.fringe;

/** Gitcat: his tail splits near its end, and the second end goes the other way (or up, when that would be the floor). */
export const forkOf = (p: Pt[], ground: number): Pt[] => {
  const n = p.length;
  const [a, o, b] = [p[n - 4] ?? p[0], p[n - 3], p[n - 2]];
  const along = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const half = (x: number) => x - Math.round(x / (Math.PI * 2)) * Math.PI * 2;
  const angle = ([x, y]: Pt) => Math.atan2(y - o[1], x - o[0]);
  const side = Math.sign(half(angle(p[n - 1]) - along)) || 1;
  const end = (turned: (w: number) => number): Pt[] =>
    [p[n - 2], p[n - 1]].map((q) => {
      const r = Math.hypot(q[0] - o[0], q[1] - o[1]);
      const w = turned(angle(q));
      return [o[0] + r * Math.cos(w), o[1] + r * Math.sin(w)] as Pt;
    });
  const away = end((w) => along - side * Math.max(0.5, Math.abs(half(w - along))));
  if (Math.max(away[0][1], away[1][1]) < ground - 6) return [o, ...away];
  // lying on the floor: the second end curls up instead
  const [up, down] = [end((w) => w + 0.85), end((w) => w - 0.85)];
  return [o, ...(up[1][1] < down[1][1] ? up : down)];
};
export const tailPts = (L: CatLook, P: Pose): Pt[] => (L.git ? [...P.tail, ...forkOf(P.tail, P.ground)] : P.tail);

const UPRIGHT: PoseName[] = ['sit', 'reach', 'wave', 'back', 'wash'];
/** how much wider this build is than the pose's own outline */
export const widthOf = (g: Drawn, pose: PoseName, b: Build) => {
  const up = UPRIGHT.includes(pose);
  if (b === 'tom' || b === 'chonk') return up ? 1.24 : 1.06;
  if (b === 'long') return up || g === 'realistic' ? 1.08 : 1.02;
  return 1;
};
const TAIL_OF: Record<'normal' | 'realistic', Record<Build, number[]>> = {
  normal: { slim: [12, 12, 12, 11.6, 11.2], chonk: [12, 12, 12, 11.6, 11.2], tom: [14, 14, 13.5, 13, 12.5], long: [12, 17, 21.5, 20, 12], eight: [12, 12, 12, 11.6, 11.2] },
  realistic: { slim: [9.5, 9.5, 9, 8.5, 8], chonk: [9.5, 9.5, 9, 8.5, 8], tom: [12, 12, 11.5, 11, 10], long: [11, 16, 20, 19, 11], eight: [9.5, 9.5, 9, 8.5, 8] },
};
const TAIL = { ...TAIL_OF, storybook: TAIL_OF.normal };

/** Brushed long hair (Expen and Bella): the same soft points all along an edge, and never a wild one. */
function brushed(p: Pt[], every: number, long: number, wide: number, ground: number): string[] {
  return walkAlong(p, every).flatMap(({ x, y, nx, ny }) => {
    if (ny < -0.2 || y > ground - 12) return []; // smooth on top, and nothing on the floor
    const [dx, dy] = [nx * 0.8, ny * 0.5 + 0.75];
    const l = Math.hypot(dx, dy) || 1;
    return [lock(x - nx * 6, y - ny * 6, x + (dx / l) * long, y + (dy / l) * long, wide, 0)];
  });
}
/** A tail like a feather: thick in the middle, with points that lie along it. */
function plume(g: Drawn, pose: PoseName): string[] {
  const P = POSES[g][pose];
  const k = g !== 'realistic' ? 1 : 0.9;
  const w = [12, 20, 26, 23, 10].map((x) => x * k);
  const mid = sample(P.tail, 24);
  const n = mid.length;
  const tip = mid[n - 1];
  const [bx, by] = mid[n - 5];
  const t = Math.hypot(tip[0] - bx, tip[1] - by) || 1;
  const points = walkAlong(ribbonPts(P.tail, w, 12), 29 * k).flatMap(({ x, y, nx, ny }) => {
    let at = 0;
    mid.forEach(([mx, my], i) => {
      if (Math.hypot(mx - x, my - y) < Math.hypot(mid[at][0] - x, mid[at][1] - y)) at = i;
    });
    if (at < 6 || at > n - 4) return [];
    const [a, b] = [mid[at - 1], mid[Math.min(n - 1, at + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [dx, dy] = [nx * 0.62 + ((b[0] - a[0]) / l) * 0.95, ny * 0.62 + ((b[1] - a[1]) / l) * 0.95];
    const [ex, ey] = [x + dx * 15 * k, y + dy * 15 * k];
    return ey > P.ground + 4 ? [] : [lock(x - nx * 7, y - ny * 7, ex, ey, 19 * k, 0)];
  });
  const end = lock(bx, by, tip[0] + ((tip[0] - bx) / t) * 16 * k, tip[1] + ((tip[1] - by) / t) * 16 * k, 20 * k, 0);
  return [ribbon(P.tail, w, 12), ...points, end];
}

const limb = (g: Drawn, b: Build) => (l: Limb) => [ribbon(l.p, l.w.map((x) => x * (b === 'tom' ? 1.1 : 1)), 5), pawShape(g, l)];
export const bodyParts = (g: Drawn, pose: PoseName, b: Build) => {
  const P = poseOf(g, pose, { eight: b === 'eight' });
  const wide = widthOf(g, pose, b);
  const tall = (b === 'tom' || b === 'chonk') && !UPRIGHT.includes(pose) ? 1.1 : 1;
  const cx = P.torso.reduce((a, q) => a + q[0], 0) / P.torso.length;
  const torso = blob(P.torso.map(([x, y]) => [cx + (x - cx) * wide, P.ground + (y - P.ground) * tall] as Pt));
  const one = limb(g, b);
  return {
    near: [torso, ...(b === 'long' ? brushed(P.torso.map(([x, y]) => [cx + (x - cx) * wide, y] as Pt), 27, g !== 'realistic' ? 15 : 14, 14, P.ground) : []), ...P.near.flatMap(one)],
    far: P.far.flatMap(one),
    arm: P.arm ? one(P.arm) : [],
    tail: b === 'long' ? plume(g, pose) : [ribbon(P.tail, TAIL[g][b], 12)],
  };
};

// ---------- Motmot ----------
/** one long lock of hair: from its root to its tip, with a curve */
export function lock(x0: number, y0: number, x1: number, y1: number, w: number, bend: number) {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const l = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / l, dx / l];
  const at = (t: number, s: number) => `${(x0 + dx * t + nx * (bend * Math.sin(Math.PI * t) + s)).toFixed(1)} ${(y0 + dy * t + ny * (bend * Math.sin(Math.PI * t) + s)).toFixed(1)}`;
  return `M${at(0, -w * 0.6)}C${at(0.35, -w * 0.85)} ${at(0.72, -w * 0.6)} ${at(1, 0)}C${at(0.72, w * 0.5)} ${at(0.35, w * 0.85)} ${at(0, w * 0.6)}Z`;
}
export type LockSpec = [number, number, number, number, number, number];
export const locks = (a: LockSpec[]) => a.map((q) => lock(...q));

/** Long uneven locks along the edge of a shape: short on top, long where the hair hangs. */
function hang(p: Pt[], { every, long, seed, ground = Infinity, tip }: { every: number; long: number; seed: number; ground?: number; tip?: [number, number] }): string[] {
  const r = rng(seed);
  return walkAlong(p, every).flatMap(({ x, y, nx, ny }) => {
    const [a, b, c] = [r(), r(), r()];
    // hair falls down; on a tail it falls towards the tip
    let [ux, uy] = tip ? [tip[0] - x, tip[1] - y] : [nx * 0.62 + (a - 0.5) * 0.7, Math.max(0.35, ny) * 0.9 + 0.5];
    if (tip) {
      const l = Math.hypot(ux, uy) || 1;
      ux = (ux / l) * 0.8 + nx * (0.55 + a * 0.4);
      uy = (uy / l) * 0.8 + ny * (0.55 + a * 0.4);
    }
    const l = Math.hypot(ux, uy) || 1;
    const up = ny < -0.45;
    const len = long * (up && !tip ? 0.42 + b * 0.3 : 0.72 + b * 0.62);
    if (up && !tip) {
      ux = (ux / l) * 1.3;
      uy = -0.15 + c * 0.35;
    }
    const m = Math.hypot(ux, uy) || 1;
    const [tx, ty] = [x + (ux / m) * len, Math.min(ground - 1 + c * 3, y + (uy / m) * len)];
    if (Math.hypot(tx - x, ty - y) < 7) return [];
    return [lock(x - nx * 9, y - ny * 9, tx, ty, 9.5 + c * 4, (a - 0.5) * 16)];
  });
}
/** loose strands inside the coat, following the fall of the hair */
export function strands(p: Pt[], n: number, seed: number, from: [number, number]): string {
  const r = rng(seed);
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let d = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5 + (r() - 0.5) * 0.8) / n) * (x1 - x0);
    const y = y0 + (0.24 + r() * 0.42) * (y1 - y0);
    const side = Math.sign(x - from[0]) || 1;
    const l = 18 + r() * 18;
    d += `M${x.toFixed(1)} ${y.toFixed(1)}q${(side * (2 + r() * 5)).toFixed(1)} ${(l * 0.45).toFixed(1)} ${(side * (r() * 9 - 2)).toFixed(1)} ${l.toFixed(1)}`;
  }
  return d;
}

export type Coat = { base: string[]; hair: string[] };
const legs = (g: Drawn, a: Limb[]) => a.flatMap((l) => [blob(ribbonPts(l.p, l.w, 5)), pawShape(g, l)]);
/** long hair on the back of each leg */
const feather = (a: Limb[], seed: number) => {
  const r = rng(seed);
  return a
    .filter((l) => !l.up && l.p.length > 2)
    .flatMap((l) => {
      const [x, y] = l.p[1];
      const w = l.w[1];
      return [lock(x + w * 0.4, y - 10, x + w + 7 + r() * 6, y + 14, 7, -4), lock(x + w * 0.3, y, x + w + 3 + r() * 6, y + 25, 7, -3)];
    });
};
export const shaggyBody = (g: Drawn, pose: PoseName): Pt[] => {
  const P = POSES[g][pose];
  const cx = P.torso.reduce((a, q) => a + q[0], 0) / P.torso.length;
  const wide = UPRIGHT.includes(pose) ? 1.06 : 1.02;
  return P.torso.map(([x, y]) => [cx + (x - cx) * wide, y] as Pt);
};
const SEEDS: Record<PoseName, number> = { sit: 25, loaf: 32, walk: 32, walk2: 32, stretch: 53, curl: 32, reach: 39, perch: 39, wave: 25, belly: 39, back: 25, wash: 25, step: 32, sniff: 32 };
export const shaggyParts = (g: Drawn, pose: PoseName): { near: Coat; far: Coat | null; arm: Coat | null; tail: Coat } => {
  const P: Pose = POSES[g][pose];
  const body = shaggyBody(g, pose);
  const grounded = pose === 'loaf' || pose === 'curl' || pose === 'sit' || pose === 'back' || pose === 'wash' || pose === 'wave' || pose === 'belly';
  const tail = ribbonPts(P.tail, [10, 13, 16, 15, 9], 8);
  const end = P.tail[P.tail.length - 1];
  const before = P.tail[P.tail.length - 2];
  const beyond: [number, number] = [end[0] + (end[0] - before[0]) * 1.6, end[1] + (end[1] - before[1]) * 1.6];
  return {
    near: { base: [blob(body), ...legs(g, P.near)], hair: [...hang(body, { every: 27, long: grounded ? 27 : 33, seed: SEEDS[pose], ground: P.ground }), ...feather(P.near, 8)] },
    far: P.far.length ? { base: legs(g, P.far), hair: feather(P.far, 3) } : null,
    arm: P.arm ? { base: legs(g, [P.arm]), hair: [lock(P.arm.p[1][0], P.arm.p[1][1] + 6, P.arm.p[1][0] - 12, P.arm.p[1][1] + 30, 8, -4), lock(P.arm.p[0][0] - 12, P.arm.p[0][1] + 6, P.arm.p[0][0] - 18, P.arm.p[0][1] + 34, 8, 3)] } : null,
    tail: { base: [blob(tail)], hair: hang(tail, { every: 20, long: 27, seed: 12, tip: beyond }) },
  };
};

/** Motmot's head, the same in both looks (Realistic draws it a bit smaller). */
export const MOTMOT = {
  head: HEADS.normal.head,
  ear: [[14, -38], [25, -60], [42, -78], [54, -76], [64, -53], [69, -14], [38, -10]] as Pt[],
  earIn: [[29, -41], [36, -55], [46, -67], [53, -64], [58, -45], [58, -24], [41, -24]] as Pt[],
  earHair: [[44, -66, 40, -98, 6, 4], [50, -68, 58, -94, 6, -4], [60, -40, 84, -52, 7, 5]] as LockSpec[],
  earInHair: [[42, -24, 40, -58, 4.6, 3], [49, -24, 53, -62, 4.6, -3], [56, -28, 64, -50, 4.2, -2]] as LockSpec[],
  cheeks: [
    [-58, -14, -92, 2, 12, -7], [-62, 6, -106, 36, 14, -10], [-60, 24, -92, 74, 14, -8], [-46, 38, -72, 92, 14, 6], [-26, 44, -40, 98, 13, -5], [-4, 46, -12, 88, 12, 4],
    [58, -16, 96, -8, 12, 9], [62, 6, 100, 44, 13, 8], [58, 26, 100, 66, 13, 11], [44, 38, 62, 98, 14, -7], [22, 44, 28, 92, 13, 5],
  ] as LockSpec[],
  cowlick: [[-16, -38, -40, -80, 9, 7], [-2, -40, 6, -96, 10, -9], [12, -38, 44, -74, 9, -8], [-24, -36, -20, -70, 8, -4]] as LockSpec[],
  wisps: [[-50, 30, -64, 58, 9, -5], [52, 30, 70, 52, 9, 6], [-34, 42, -42, 62, 8, 3], [36, 42, 40, 64, 8, -3]] as LockSpec[],
  muzzle: [[0, 23], [20, 27], [25, 38], [15, 48], [0, 50], [-15, 48], [-25, 38], [-20, 27]] as Pt[],
  muzzleHair: [[-14, 42, -24, 56, 6, -3], [-3, 44, -6, 60, 6, 2], [9, 44, 14, 58, 6, -2]] as LockSpec[],
  // the fringe, longest first; parted a bit off the middle, never even
  fringeBack: [[-10, -42, -74, 14, 14, 12], [-10, -44, -58, 34, 14, 11], [6, -44, 76, 18, 14, -13], [-8, -44, -42, 40, 13, 8]] as LockSpec[],
  fringe: [[-8, -46, -25, 30, 13, 7], [-6, -46, -9, 21, 12, 4], [0, -46, 9, 10, 11, -3], [4, -46, 62, -2, 13, -12], [-10, -44, -52, 6, 12, 10]] as LockSpec[],
  /** the fringe bounces up when he is surprised or in love, and both eyes show */
  fringeUp: [[-10, -44, -62, -30, 12, 9], [-8, -46, -44, -8, 12, 9], [-4, -46, -14, -12, 11, 4], [2, -46, 22, -14, 11, -5], [6, -46, 58, -26, 12, -10]] as LockSpec[],
};
