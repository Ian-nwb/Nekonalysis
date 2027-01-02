import React from 'react';
import { G, Path } from 'react-native-svg';
import type { CatLook } from '../cats';
import type { Eyes, Mouth, Outfit } from './Cat';
import { FACE, HATS, NECK } from './Wear';
import { mix } from './geom';
import { dark, soft } from './Mochi';
import type { PoseName } from './poses';
import type { Figure, FigureProps } from './Puppet';
import { CORAL, MINT } from './Secret';

// Pixel: the cats of an old handheld game. Each one is worked out on a grid of 38 by 38 squares: simple shapes first,
// then the coat, two steps of shade, the face, and a dark line around everything. It moves in steps, like a game does.

const W = 38;
const TOP = 7; // rows above the picture, for tall hats
const H = 38 + TOP;
const U = 6.2; // one square, in cat units
type Put = (x: number, y: number, c: string) => void;

type Rig = { head: [number, number]; body: [number, number, number, number]; kind: 'up' | 'flat' | 'stand'; arms?: number[]; legs?: number; belly?: boolean; low?: boolean; lick?: boolean };
const UP: Rig = { head: [18, 14], body: [18.5, 28, 8, 8.5], kind: 'up' };
const RIGS: Record<PoseName, Rig> = {
  sit: UP,
  wave: { ...UP, arms: [-1] },
  reach: { ...UP, head: [18, 13], arms: [-1, 1] },
  loaf: { head: [15, 21], body: [20, 30, 13, 6.5], kind: 'flat' },
  perch: { head: [15, 21], body: [20, 30, 13, 6.5], kind: 'flat' },
  belly: { head: [13, 23], body: [21, 31, 13, 5.5], kind: 'flat', belly: true },
  curl: { head: [12, 25], body: [20, 31, 14, 6], kind: 'flat', low: true },
  walk: { head: [12, 16], body: [20, 26, 11, 5.5], kind: 'stand', legs: 0 },
  walk2: { head: [12, 15], body: [20, 25, 11, 5.5], kind: 'stand', legs: 1 },
  stretch: { head: [10, 24], body: [20, 28, 12, 5], kind: 'stand', legs: 0 },
  back: UP,
  wash: { ...UP, head: [18, 15], lick: true },
  step: { head: [12, 15], body: [20, 25, 11, 5.5], kind: 'stand', legs: 2 },
  sniff: { head: [10, 24], body: [20, 26, 11, 5.5], kind: 'stand', legs: 0 },
};

/** the coat of the head: (dx, dy) from its middle */
function headCoat(L: CatLook, dx: number, dy: number): string {
  const F = L.fur;
  const cap = L.cap ?? L.earL;
  const O = '#FDB36C';
  const a = Math.abs(dx);
  switch (L.patches) {
    case 'calico':
      if (a < 2.6 + (dy + 9) * -0.15 && dy < -4.5) return '#43394F';
      return a > 1.8 + Math.max(0, dy + 4) * 0.55 && dy < 6 ? O : F;
    case 'elegcalico':
      return dx < -2 && dy < 2 ? L.earL : dx > 3 && dy < 4 ? L.earR : F;
    case 'tuxedo':
      return a < 1.4 + Math.max(0, dy + 4) * 0.62 && dy > -4 ? '#FFFAF6' : F;
    case 'orange':
      return dy > 1.5 && a < 5 ? '#FFFAF6' : dy < -4 && (a < 0.6 || (a > 2.4 && a < 3.6)) ? '#E8924E' : F;
    case 'cap':
      return a > Math.max(0, dy + 6.5) * 0.42 && dy < 1.5 ? cap : F;
    case 'band':
      return a > Math.max(0, dy + 6.5) * 0.9 && dy < -1 ? (L.stripe && dy < -4 && Math.round(a) % 3 === 0 ? L.stripe : cap) : F;
    case 'blackcap':
      return (dx < -1 && dy < -2.5 + (dx + 10) * 0.12) || (dx > 1 && dy < -3 + dx * 0.6) ? cap : F;
    case 'earpatch':
      return a > 3.2 && dy < -3.4 ? cap : F;
    case 'points':
      return (dx * dx) / 26 + ((dy - 2.6) * (dy - 2.6)) / 14 < 1 ? cap : F;
    case 'tabby':
      if (dy > 1.6 && a < 4.4) return L.muzzle ?? '#FFFAF6';
      if (dy < -3.4 && [0, 3].includes(Math.round(a))) return L.stripe ?? F;
      return a > 7 && (Math.round(dy) === 0 || Math.round(dy) === 3) ? L.stripe ?? F : F;
    case 'tortie':
      return dx > 0.4 + Math.sin(dy) ? cap : (dx + 6) * (dx + 6) + (dy + 5) * (dy + 5) < 5 ? cap : F;
    default:
      return L.git && dy > 1.5 && a < 5 ? '#FFFAF6' : F;
  }
}
function bodyCoat(L: CatLook, dx: number, dy: number, rx: number): string {
  const F = L.fur;
  const t = dx / rx;
  const cap = L.cap ?? L.earL;
  if (L.spots?.length) return t > 0.35 && dy > -3 ? L.spots[0] : t < -0.55 ? L.spots[1 % L.spots.length] : F;
  switch (L.patches) {
    case 'calico':
      return t > 0.4 ? '#FDB36C' : t < -0.6 && dy > 1 ? '#43394F' : F;
    case 'elegcalico':
      return t > 0.4 ? L.earR : t < -0.55 ? L.earL : F;
    case 'tuxedo':
    case 'orange':
      return Math.abs(t) < 0.5 ? '#FFFAF6' : F;
    case 'cap':
    case 'band':
    case 'blackcap':
    case 'earpatch':
      return t > 0.42 ? cap : F;
    case 'tabby':
      return Math.abs(t) > 0.5 && Math.round(dy) % 3 === 0 ? L.stripe ?? F : F;
    case 'tortie':
      return Math.sin(dx * 0.9 + dy * 1.3) > 0.35 ? cap : F;
    default:
      return F;
  }
}

const OUTFIT: Record<Outfit, (p: Put, x: number, y: number) => void> = {
  bow: (p, x, y) => [[3, -9], [3, -8], [3, -7], [4, -8], [6, -8], [7, -9], [7, -8], [7, -7]].forEach(([a, b]) => p(x + a, y + b, '#FF9EC4')) as unknown as void,
  flowers: (p, x, y) => [-6, -3, 0, 3, 6].forEach((a, i) => ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([u, v]) => p(x + a + u, y - 8 + v + (Math.abs(a) > 4 ? 1 : 0), u || v ? ['#FFB3CF', '#C9B2FF', '#FFFFFF', '#9FD8FF', '#FFB3CF'][i] : '#FFE28F')))),
  strawberry: (p, x, y) => {
    for (let b = 0; b < 6; b++) for (let a = -b - 1; a <= b + 1; a++) p(x + a, y - 13 + b, b < 2 ? '#8EDB9A' : (a + b * 2) % 4 === 0 ? '#FFE9A8' : '#FF7A93');
  },
  frog: (p, x, y) => {
    for (let b = 0; b < 4; b++) for (let a = -7 + (b === 0 ? 1 : 0); a <= 7 - (b === 0 ? 1 : 0); a++) p(x + a, y - 11 + b, '#8EDB9A');
    [-5, 5].forEach((e) => [[-1, 0], [0, 0], [1, 0], [-1, -1], [0, -1], [1, -1]].forEach(([u, v]) => p(x + e + u, y - 12 + v, u || v ? '#8EDB9A' : '#33203C')));
  },
  scarf: (p, x, y) => {
    for (let a = -7; a <= 7; a++) for (let b = 0; b < 3; b++) p(x + a, y + 8 + b, (a + 20) % 4 === 0 ? '#FFFFFF' : '#8FD3F8');
    for (let b = 0; b < 4; b++) [3, 4, 5].forEach((a) => p(x + a, y + 11 + b, b === 2 ? '#FFFFFF' : '#7CC7F2'));
  },
  party: (p, x, y) => {
    for (let b = 0; b < 7; b++) for (let a = -Math.floor(b / 1.8); a <= Math.floor(b / 1.8); a++) p(x + a, y - 15 + b, b % 3 === 1 ? '#FFFFFF' : '#C9A2FF');
    p(x, y - 16, '#FFE28F');
  },
  crown: (p, x, y) => {
    for (let a = -5; a <= 5; a++) for (let b = 0; b < 3; b++) p(x + a, y - 10 + b, '#FFD65C');
    [-5, 0, 5].forEach((a) => [0, 1].forEach((b) => p(x + a, y - 12 + b, b ? '#FFD65C' : '#FF9EC4')));
    p(x, y - 9, '#FF5F93');
  },
  star: (p, x, y) => [[5, -11], [4, -10], [5, -10], [6, -10], [3, -9], [4, -9], [5, -9], [6, -9], [7, -9], [4, -8], [5, -8], [6, -8], [4, -7], [6, -7]].forEach(([a, b]) => p(x + a, y + b, '#FFD65C')) as unknown as void,
  beanie: (p, x, y) => {
    for (let b = 0; b < 5; b++) for (let a = -7 + Math.max(0, 2 - b); a <= 7 - Math.max(0, 2 - b); a++) p(x + a, y - 11 + b, b > 2 ? '#FFC2DA' : a % 3 === 0 ? '#FF9EC4' : '#F27BA8');
    [[0, -13], [-1, -12], [0, -12], [1, -12]].forEach(([a, b]) => p(x + a, y + b, '#FFFFFF'));
  },
  witch: (p, x, y) => {
    for (let b = 0; b < 6; b++) for (let a = -Math.floor(b / 1.6) - 1; a <= Math.floor(b / 1.6) + 1; a++) p(x + a + (b < 2 ? 1 : 0), y - 15 + b, b === 5 ? '#FFB3CF' : '#8E6CD8');
    for (let a = -8; a <= 8; a++) p(x + a, y - 9, '#A585EA');
  },
  chef: (p, x, y) => {
    for (let b = 0; b < 4; b++) for (let a = -6 + (b === 0 ? 2 : 0); a <= 6 - (b === 0 ? 2 : 0); a++) p(x + a, y - 15 + b, '#FFFFFF');
    for (let b = 0; b < 3; b++) for (let a = -4; a <= 4; a++) p(x + a, y - 11 + b, a % 2 ? '#FFF6FB' : '#DCCBE8');
  },
  salakot: (p, x, y) => {
    for (let b = 0; b < 6; b++) for (let a = -b * 2; a <= b * 2; a++) p(x + a, y - 14 + b, a % 4 === 0 ? '#C99A52' : '#F2CF8A');
  },
  cowboy: (p, x, y) => {
    for (let b = 0; b < 4; b++) for (let a = -4; a <= 4; a++) if (b || Math.abs(a) > 1) p(x + a, y - 14 + b, b === 3 ? '#7CC7F2' : '#C98A5C');
    for (let a = -9; a <= 9; a++) p(x + a, y - 10 - (Math.abs(a) > 7 ? 1 : 0), '#D9A070');
  },
  bunny: (p, x, y) => {
    [-4, 2].forEach((e) => { for (let b = 0; b < 8; b++) for (let a = 0; a < 3; a++) p(x + e + a, y - 16 + b, a === 1 && b > 1 ? '#FFB3CF' : '#FFFFFF'); });
  },
  grad: (p, x, y) => {
    for (let a = -8; a <= 8; a++) for (let b = 0; b < 2; b++) p(x + a, y - 12 + b, '#665AA6');
    for (let a = -5; a <= 5; a++) for (let b = 0; b < 2; b++) p(x + a, y - 10 + b, '#4E4480');
    [0, 1, 2, 3].forEach((b) => p(x + 7, y - 10 + b, '#FFDA6E'));
  },
  glasses: (p, x, y) => {
    [-5, 5].forEach((e) => { for (let b = -3; b <= 2; b++) for (let a = -3; a <= 3; a++) if ((Math.abs(a) === 3) !== (b === -3 || b === 2)) p(x + e + a, y + b, '#FF9EC4'); });
    [-1, 0, 1].forEach((a) => p(x + a, y - 1, '#FF9EC4'));
  },
  shades: (p, x, y) => {
    [-5, 5].forEach((e) => { for (let b = -2; b <= 1; b++) for (let a = -3; a <= 3; a++) if (b < 1 || Math.abs(a) < 3) p(x + e + a, y + b, a === -2 && b === -1 ? '#FFFFFF' : '#3B2B52'); });
    [-1, 0, 1].forEach((a) => p(x + a, y - 2, '#3B2B52'));
  },
  bowtie: (p, x, y) => {
    for (let a = -4; a <= 4; a++) for (let b = -Math.ceil(Math.abs(a) / 2); b <= Math.ceil(Math.abs(a) / 2); b++) p(x + a, y + 10 + b, a === 0 ? '#FF9DB4' : '#FF6F8F');
  },
  tie: (p, x, y) => {
    for (let a = -6; a <= 6; a++) p(x + a, y + 8 + (Math.abs(a) < 4 ? 1 : 0), '#FFFFFF');
    for (let b = 0; b < 6; b++) for (let a = b > 2 ? -1 : 0; a <= (b > 2 ? 1 : 0); a++) p(x + a, y + 9 + b, b % 3 === 1 ? '#DCEBFF' : '#6FA8F0');
  },
  bandana: (p, x, y) => {
    for (let b = 0; b < 6; b++) for (let a = -7 + b; a <= 7 - b; a++) p(x + a, y + 8 + b, (a + b * 2 + 20) % 4 === 0 ? '#FFFFFF' : '#FF8A7A');
  },
  pearls: (p, x, y) => {
    for (let a = -6; a <= 6; a += 2) p(x + a, y + 8 + (Math.abs(a) < 4 ? 1 : 0), a === 0 ? '#FFB3CF' : '#FFF9F2');
  },
  headphones: (p, x, y) => {
    for (let a = -8; a <= 8; a++) p(x + a, y - 9 + Math.round((a * a) / 24), '#C9A2FF');
    [-10, 9].forEach((a) => [0, 1].forEach((u) => [-3, -2, -1, 0, 1].forEach((b) => p(x + a + u, y + b, '#FF9EC4'))));
  },
};

const INK = '#33203C';
const cache = new Map<string, [string, string][]>();
const lookKey = new WeakMap<CatLook, number>();
let lookN = 0;

/** Every square of one picture, gathered into one path per color. */
function paint(L: CatLook, pose: PoseName, eyes: Eyes, mouth: Mouth, gaze: [number, number], wear: Outfit | null, beat: boolean, mirror: boolean): [string, string][] {
  if (!lookKey.has(L)) lookKey.set(L, ++lookN);
  const gx = gaze[0] > 1 ? 1 : gaze[0] < -1 ? -1 : 0;
  const key = [lookKey.get(L), pose, eyes, mouth, gx, wear, beat, mirror].join();
  const hit = cache.get(key);
  if (hit) return hit;
  const R = RIGS[pose];
  const behind = pose === 'back';
  const side = mirror ? -1 : 1; // the marks on the face turn back when the picture is turned around
  const wide = L.chonk ? 1.18 : L.tom ? 1.1 : 1;
  const bob = beat ? 1 : 0;
  const hx = R.head[0];
  const hy = R.head[1] + bob;
  const [bx, by0, brx0, bry] = R.body;
  const by = by0;
  const brx = brx0 * wide;
  const grid: (string | null)[] = Array(W * H).fill(null);
  const put: Put = (x, y, c) => {
    const [i, j] = [Math.round(x), Math.round(y) + TOP];
    if (i >= 0 && i < W && j >= 0 && j < H) grid[j * W + i] = c;
  };
  const shade = (c: string, k: number) => {
    const f = soft(c);
    return k > 0 ? mix(f, '#FFFFFF', dark(c) ? 0.18 : 0.42) : k < 0 ? mix(f, dark(c) ? '#120A20' : '#8A4F86', dark(c) ? 0.4 : 0.26) : f;
  };
  const oval = (cx: number, cy: number, rx: number, ry: number, coat: (dx: number, dy: number) => string, square = 2) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const [dx, dy] = [x - cx, y - cy];
        const d = Math.abs(dx / rx) ** square + Math.abs(dy / ry) ** square;
        if (d > 1) continue;
        const l = (dx / rx) * 0.55 + (dy / ry) * 0.85; // light from the upper left
        put(x, y, shade(coat(dx, dy), l > 0.62 ? -1 : l < -0.78 ? 1 : 0));
      }
  };
  const dot = (x: number, y: number, r: number, c: string) => oval(x, y, r, r, () => c);
  // the tail
  const T = L.tail;
  const ring = L.patches === 'tabby' || L.patches === 'band' || L.patches === 'orange' ? L.stripe ?? '#E8924E' : T;
  const wag = beat ? 1 : -1;
  const path: [number, number][] =
    R.kind === 'flat' ? [] : R.kind === 'stand' ? [[31, 25], [33, 22], [33 + wag, 19], [34 + wag, 16], [34 + wag * 2, 13]] : [[26, 34], [29, 34], [31, 32], [32, 29], [32 + wag, 26]];
  path.forEach(([x, y], i) => dot(x + (wide - 1) * 6, y, L.fluff || L.fringe ? 3 : 2, i % 2 ? ring : i === 4 && L.git ? MINT : T));
  if (L.git && R.kind !== 'flat') [[34, 32], [36, 30]].forEach(([x, y]) => dot(x, y - (R.kind === 'stand' ? 10 : 0), 1.5, CORAL));
  // more legs
  if (L.eight) [-1.35, -1, 1, 1.35].forEach((m) => dot(bx + m * (brx + 1), 35, 2, L.feet));
  // legs and arms behind
  if (R.kind === 'stand')
    [[-7, 1], [-3, 0], [5, 1], [9, 0]].forEach(([dx, on], i) => {
      const up = R.legs === 2 ? 0 : (R.legs ? 1 - on : on) ? 1 : 0;
      for (let y = by + 2; y <= 35 - up; y++) for (let x = 0; x < 3; x++) put(bx + dx + x, y, shade(y > 32 - up ? L.feet : L.fur, i % 2 ? 0 : -1));
    });
  if (L.fluff || L.fringe) oval(bx, by, brx + 1.5, bry + 0.5, (dx, dy) => (Math.round(dx + dy * 2) % 3 ? L.fluff ?? L.fur : L.fur));
  oval(bx, by, brx, bry, (dx, dy) => bodyCoat(L, dx, dy, brx), R.kind === 'flat' ? 2.6 : 2.2);
  (R.arms ?? []).forEach((m) => {
    for (let i = 0; i < 6; i++) dot(hx + m * (8 + i * 0.7) * wide, by - 3 - i * 1.7 - (beat ? 1 : 0), 1.9, i > 3 ? L.feet : L.fur);
    put(hx + m * 11.6 * wide, by - 11.8 - bob, '#FF9DB8');
  });
  if (R.kind === 'up') [-4, 3].forEach((dx) => { for (let y = 34; y <= 36; y++) for (let x = 0; x < 4; x++) if (y !== 34 || (x > 0 && x < 3)) put(bx + dx + x - 0.5, y - 0.4, shade(L.feet, y === 34 ? 1 : 0)); });
  if (R.kind === 'flat' && !R.low && !R.belly) [-9, -4].forEach((dx) => [0, 1, 2].forEach((x) => [35, 36].forEach((y) => put(bx + dx + x, y, shade(L.feet, 1)))));
  if (R.kind === 'flat') for (let x = 0; x < 12; x++) [0, 1, 2].forEach((y) => put(bx + brx - x - 1, 34 + y - (x < 2 ? 1 : 0), shade(x % 4 < 2 ? T : ring, y === 0 ? 1 : 0)));
  if (R.belly) [0, 5].forEach((dx) => { for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) put(bx + dx + x, 24 + y - (dx ? bob : 0), y < 2 ? shade(L.feet, 1) : soft(L.fur)); put(bx + dx + 1, 25 - (dx ? bob : 0), '#FF9DB8'); });
  // the ears
  const rx = 10 * (wide > 1 ? 1.08 : 1);
  const tall = L.retro ? 9 : L.tallEars ? 8 : L.tom ? 5 : L.fluff && !L.plainEars ? 7.6 : 6.4;
  [-1, 1].forEach((m) => {
    const c = m * side < 0 !== behind ? L.earL : L.earR;
    for (let y = 0; y < tall + 3; y++) {
      const w = Math.min(5.4, (y + 1) * (5.4 / tall));
      for (let x = 0; x < w; x++) {
        const px = hx + m * (rx - 1.6 - x - (y < 3 ? 0 : 0)) + (m < 0 ? 0 : 0);
        const inside = !behind && x > 0.6 && x < w - 1.2 && y > 2;
        put(px, hy - 5 - tall + y, inside ? mix(L.innerEar, '#FF9DB8', 0.4) : shade(c, m < 0 && x > w - 1.5 ? 1 : 0));
      }
    }
  });
  if (L.fluff || L.fringe) for (let a = -0.3; a <= 1.3; a += 0.14) dot(hx + Math.cos(a * Math.PI) * (rx + 0.8), hy + Math.sin(a * Math.PI) * 7.8, 1.7, L.fringe ? L.fur : L.fluff!);
  oval(hx, hy, rx, 8, (dx, dy) => (behind ? (dy < 3 - Math.abs(dx) * 0.2 ? L.cap ?? (dx * side < 0 ? L.earR : L.earL) : L.fur) : headCoat(L, dx * side, dy)), 2.5);
  if (L.collar && !(wear && NECK.includes(wear)) && R.kind === 'up') {
    for (let x = -6; x <= 6; x++) put(hx + x, hy + 8 + (Math.abs(x) < 4 ? 1 : 0), L.collar);
    if (!behind) [[0, 9], [1, 9], [0, 10], [1, 10]].forEach(([x, y]) => put(hx + x - 0.5, hy + y, x + y === 9 ? '#FFF3B0' : '#FFD65C'));
  }
  const k = dark(L.fur);
  const face = () => {
  const lit = k || L.patches === 'points';
  if (L.eyePatch) for (let y = -4; y <= 3; y++) for (let x = 2; x <= 8; x++) if ((x === 2 || x === 8 ? 1 : 0) + (y === -4 || y === 3 ? 1 : 0) < 2) put(hx + x * side, hy + y, soft(L.eyePatch));
  if (L.noseMask) for (let y = -4; y <= 3; y++) [0, 1].forEach((x) => put(hx + x - 0.5, hy + y, L.noseMask!));
  if (L.brow) [-1, 1].forEach((m) => [4, 5, 6].forEach((x) => put(hx + m * x, hy - 4, L.brow!)));
  const line = k ? '#F6EEFF' : INK;
  [-1, 1].forEach((m) => {
    const ex = hx + m * 5;
    const s = (a: number, b: number, c: string) => put(ex + a, hy + b, c);
    const shut = eyes === 'smile' || eyes === 'sleep';
    if (eyes === 'heart') [[-1, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [0, 1]].forEach(([a, b]) => s(a, b, '#FF5F93'));
    else if (eyes === 'dizzy') [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]].forEach(([a, b]) => s(a, b, line));
    else if (shut) [[-2, 0], [-1, eyes === 'smile' ? -1 : 1], [0, eyes === 'smile' ? -1 : 1], [1, eyes === 'smile' ? -1 : 1], [2, 0]].forEach(([a, b]) => s(a, b, line));
    else {
      const iris = mix(L.iris, '#FFFFFF', 0.22);
      const glow = lit || (!!L.eyePatch && m * side > 0); // on dark fur the eye is the cat's color, with a dark middle
      for (let y = -2; y <= 1; y++) for (let x = -1; x <= 1; x++) s(x, y, glow ? (x === gx && y > -2 && y < 2 ? INK : iris) : y === 1 && x > -1 ? iris : INK);
      s(gx > 0 ? 0 : -1, -2, '#FFFFFF');
      if (eyes === 'half' || L.lids || L.tom) [-1, 0, 1].forEach((x) => s(x, -2, k ? '#8C7F99' : INK));
      if (eyes === 'grumpy') [-1, 0, 1, 2].forEach((x) => s(-m * x, -3 + (x > 0 ? 1 : 0), line));
    }
    [0, 1].forEach((x) => put(hx + m * (7 + x), hy + 3, k ? '#B85C84' : '#FF9DB8'));
    if (L.glasses) for (let y = -3; y <= 2; y++) for (let x = -3; x <= 3; x++) if ((Math.abs(x) === 3) !== (y === -3 || y === 2)) s(x, y, L.patches === 'elegcalico' ? '#D6A44B' : '#8E6CC8');
  });
  if (L.glasses) put(hx, hy - 1, '#D6A44B');
  const nose = mix(L.nose, '#FF8FB0', k ? 0.5 : 0.25);
  put(hx, hy + 2, nose);
  put(hx, hy + 1, nose);
  const ml = L.patches === 'points' || (k && L.patches !== 'tuxedo') ? '#F6EEFF' : INK;
  if (mouth === 'laugh' || mouth === 'meow' || mouth === 'yawn' || mouth === 'wow') {
    const big = mouth === 'yawn' ? 2 : 1;
    for (let y = 0; y <= big; y++) for (let x = -1 - (mouth === 'wow' ? -1 : 0); x <= 1; x++) put(hx + x, hy + 4 + y, y === big ? '#FFA9BF' : '#B23F66');
  } else if (mouth === 'flat') [-1, 0, 1].forEach((x) => put(hx + x, hy + 4, ml));
  else [[-2, 3], [-1, 4], [0, 3], [1, 4], [2, 3]].forEach(([x, y]) => put(hx + x, hy + y, ml));
  if (L.fringe) for (let x = -8; x <= 8; x++) for (let y = -8; y < -2 + ((x + 20) % 3) - (Math.abs(x) > 6 ? 1 : 0); y++) if (grid[(Math.round(hy + y) + TOP) * W + Math.round(hx + x)]) put(hx + x, hy + y, (x + 20) % 3 === 0 ? '#FFD9A6' : (x + 20) % 3 === 1 ? '#FBB168' : '#E8924E');
  };
  if (!behind) face();
  if (R.lick) {
    for (let i = 0; i < 4; i++) dot(hx - 9 + i * 0.7, by - 1 - i * 1.5 - bob, 1.9, i > 1 ? L.feet : L.fur);
    put(hx - 7, by - 6 - bob, '#FF9DB8');
  }
  if (L.git && !behind) [[0, -7, MINT], [0, -6, MINT], [0, -5, '#FFFFFF'], [0, -4, MINT], [2, -5, CORAL], [1, -6, CORAL]].forEach(([x, y, c]) => put(hx + (x as number), hy + (y as number), c as string));
  // from behind, glasses and ties are on the other side
  if (wear && !(behind && (FACE.includes(wear) || wear === 'tie' || wear === 'bowtie'))) OUTFIT[wear](put, hx, hy);
  // the line around it: every empty square that touches a full one
  const edge = k ? '#C9BBEA' : '#4A2D55';
  const full = grid.map((c) => c !== null);
  const out = [...grid];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (full[y * W + x]) continue;
      if ((x > 0 && full[y * W + x - 1]) || (x < W - 1 && full[y * W + x + 1]) || (y > 0 && full[(y - 1) * W + x]) || (y < H - 1 && full[(y + 1) * W + x])) out[y * W + x] = edge;
    }
  const by_ = new Map<string, string>();
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; ) {
      const c = out[y * W + x];
      let n = 1;
      while (x + n < W && out[y * W + x + n] === c) n++;
      if (c) by_.set(c, (by_.get(c) ?? '') + `M${x} ${y}h${n}v1h${-n}z`);
      x += n;
    }
  const res = [...by_];
  if (cache.size > 900) cache.clear();
  cache.set(key, res);
  return res;
}

const PixelFigure: React.FC<FigureProps> = ({ L, pose, eyes, mouth, gaze, wear, part, beat, mirror }) => {
  if (part === 'tail') return null; // the tail is part of the one picture
  return (
    <G transform={`translate(${-18.5 * U} ${-(37 + TOP) * U}) scale(${U})`}>
      {paint(L, pose, eyes, mouth, gaze, wear ?? null, !!beat, !!mirror).map(([c, d]) => (
        // a hair wider than a square, so no thin gaps show between them
        <Path key={c} d={d} fill={c} stroke={c} strokeWidth={0.06} />
      ))}
    </G>
  );
};
export const pixel: Figure = {
  Art: PixelFigure,
  tilt: () => 0,
  face: (pose) => [(RIGS[pose].head[0] - 18.5) * U, (RIGS[pose].head[1] - 37) * U],
  tailAt: null,
  tailFront: () => false,
  box: { x: -19 * U, y: -(38 + TOP) * U, w: 39 * U, h: (39 + TOP) * U },
  faceBox: (_L, wear) => (wear && HATS.includes(wear) ? { x: -16 * U, y: -42 * U, w: 31 * U, h: 30 * U } : { x: -14 * U, y: -37 * U, w: 27 * U, h: 25 * U }),
  shadow: 64,
};
